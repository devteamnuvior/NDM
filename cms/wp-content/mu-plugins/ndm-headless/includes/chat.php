<?php
/**
 * Live chat between a website visitor and the clinic's operators (user, 2026-11-29).
 *
 * A chat starts after the "Book a free consultation" form was sent, while at least one operator has the
 * Live Chat screen open. Messages travel in real time through the Next.js server (it keeps one open
 * connection to the visitor and to every operator); WordPress is where they are kept and where operators
 * work:
 *
 *   wp-admin > Live Chat         The operators' screen (capability ndm_chat).
 *   Role "Chat Operator"         Give it to a user under Users: it carries ndm_chat. Administrators have it too.
 *
 * Routes under ndm/v1. The first four are for the Next.js server only (shared secret, as bookings.php):
 *
 *   POST /chat/start                 { booking }                       Opens a chat for a saved consultation request.
 *   POST /chat/messages              { chat, id, from, operator, text, at }   Keeps one message (safe to repeat).
 *   GET  /chat/<id>/messages                                           The messages of one chat (the visitor's reconnect).
 *   POST /chat/<id>/close                                              Ends a chat.
 *   GET  /chat/admin/chats           Signed-in operators: open chats and the latest ended ones.
 *   GET  /chat/admin/chats/<id>      Signed-in operators: one chat with its messages.
 *   GET  /chat/admin/token           Signed-in operators: a fresh pass for the real-time connection.
 *
 * Two tables, <prefix>ndm_chats and <prefix>ndm_chat_messages. Chat text can hold personal and health
 * details: it is never written to a log, never emailed and never sent anywhere but the two servers.
 *
 * @package NDM_Headless
 */

defined( 'ABSPATH' ) || exit;

const NDM_HEADLESS_CHAT_CAP     = 'ndm_chat';
const NDM_HEADLESS_CHAT_ROLE    = 'ndm_chat_operator';
const NDM_HEADLESS_CHAT_VERSION = '1';
const NDM_HEADLESS_CHAT_TEXT    = 1000;
/** How long an operator's pass for the real-time connection lasts, in seconds. */
const NDM_HEADLESS_CHAT_PASS = 43200;

/**
 * The two tables' names.
 *
 * @return array{chats:string,messages:string}
 */
function ndm_headless_chat_tables() {
	global $wpdb;

	return array(
		'chats'    => $wpdb->prefix . 'ndm_chats',
		'messages' => $wpdb->prefix . 'ndm_chat_messages',
	);
}

/**
 * Creates the tables, the role and the capability once (a must-use plugin has no activation step).
 */
function ndm_headless_chat_setup() {
	if ( NDM_HEADLESS_CHAT_VERSION === get_option( 'ndm_chat_version' ) ) {
		return;
	}

	global $wpdb;

	require_once ABSPATH . 'wp-admin/includes/upgrade.php';

	$t       = ndm_headless_chat_tables();
	$charset = $wpdb->get_charset_collate();

	dbDelta(
		"CREATE TABLE {$t['chats']} (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			booking bigint(20) unsigned NOT NULL DEFAULT 0,
			name varchar(130) NOT NULL DEFAULT '',
			concerns text NOT NULL,
			page varchar(200) NOT NULL DEFAULT '',
			status varchar(10) NOT NULL DEFAULT 'open',
			created bigint(20) unsigned NOT NULL DEFAULT 0,
			last_at bigint(20) unsigned NOT NULL DEFAULT 0,
			last_text varchar(160) NOT NULL DEFAULT '',
			last_from varchar(10) NOT NULL DEFAULT '',
			PRIMARY KEY  (id),
			KEY status (status, last_at)
		) $charset;"
	);
	dbDelta(
		"CREATE TABLE {$t['messages']} (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			uid varchar(40) NOT NULL DEFAULT '',
			chat bigint(20) unsigned NOT NULL DEFAULT 0,
			sender varchar(10) NOT NULL DEFAULT '',
			operator bigint(20) unsigned NOT NULL DEFAULT 0,
			body text NOT NULL,
			at bigint(20) unsigned NOT NULL DEFAULT 0,
			PRIMARY KEY  (id),
			UNIQUE KEY uid (uid),
			KEY chat (chat, at)
		) $charset;"
	);

	if ( ! get_role( NDM_HEADLESS_CHAT_ROLE ) ) {
		add_role(
			NDM_HEADLESS_CHAT_ROLE,
			'Chat Operator',
			array(
				'read'                => true,
				NDM_HEADLESS_CHAT_CAP => true,
			)
		);
	}

	$admin = get_role( 'administrator' );

	if ( $admin ) {
		$admin->add_cap( NDM_HEADLESS_CHAT_CAP );
	}

	update_option( 'ndm_chat_version', NDM_HEADLESS_CHAT_VERSION, false );
}
add_action( 'init', 'ndm_headless_chat_setup' );

/**
 * WooCommerce keeps users who cannot edit posts out of wp-admin: operators work there.
 *
 * @param bool $prevent Whether WooCommerce keeps the user out.
 * @return bool
 */
function ndm_headless_chat_admin_access( $prevent ) {
	return current_user_can( NDM_HEADLESS_CHAT_CAP ) ? false : $prevent;
}
add_filter( 'woocommerce_prevent_admin_access', 'ndm_headless_chat_admin_access' );

/**
 * Milliseconds since 1970, as the site stamps messages.
 *
 * @return int
 */
function ndm_headless_chat_now() {
	return (int) round( microtime( true ) * 1000 );
}

/**
 * A row of the chats table as the screens read it.
 *
 * @param object $row Table row.
 * @return array<string,mixed>
 */
function ndm_headless_chat_shape( $row ) {
	return array(
		'id'       => (int) $row->id,
		'booking'  => (int) $row->booking,
		'name'     => (string) $row->name,
		'concerns' => (string) $row->concerns,
		'page'     => (string) $row->page,
		'status'   => (string) $row->status,
		'created'  => (int) $row->created,
		'lastAt'   => (int) $row->last_at,
		'lastText' => (string) $row->last_text,
		'lastFrom' => (string) $row->last_from,
	);
}

/**
 * One chat.
 *
 * @param int $id Chat ID.
 * @return object|null
 */
function ndm_headless_chat_row( $id ) {
	global $wpdb;

	$t = ndm_headless_chat_tables();

	return $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$t['chats']} WHERE id = %d", $id ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
}

/**
 * The messages of one chat, oldest first.
 *
 * @param int $id Chat ID.
 * @return array<int,array<string,mixed>>
 */
function ndm_headless_chat_messages( $id ) {
	global $wpdb;

	$t    = ndm_headless_chat_tables();
	$rows = $wpdb->get_results( $wpdb->prepare( "SELECT uid, sender, body, at FROM {$t['messages']} WHERE chat = %d ORDER BY at ASC, id ASC LIMIT 500", $id ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	$out  = array();

	foreach ( (array) $rows as $row ) {
		$out[] = array(
			'id'   => (string) $row->uid,
			'from' => (string) $row->sender,
			'text' => (string) $row->body,
			'at'   => (int) $row->at,
		);
	}

	return $out;
}

/**
 * Permission check of the operators' routes.
 *
 * @return bool
 */
function ndm_headless_chat_can_operate() {
	return current_user_can( NDM_HEADLESS_CHAT_CAP );
}

/**
 * Registers the routes.
 */
function ndm_headless_chat_register_routes() {
	$site = 'ndm_headless_booking_can_write';

	register_rest_route(
		'ndm/v1',
		'/chat/start',
		array(
			'methods'             => 'POST',
			'callback'            => 'ndm_headless_chat_start',
			'permission_callback' => $site,
		)
	);
	register_rest_route(
		'ndm/v1',
		'/chat/messages',
		array(
			'methods'             => 'POST',
			'callback'            => 'ndm_headless_chat_keep',
			'permission_callback' => $site,
		)
	);
	register_rest_route(
		'ndm/v1',
		'/chat/(?P<id>\d+)/messages',
		array(
			'methods'             => 'GET',
			'callback'            => 'ndm_headless_chat_read',
			'permission_callback' => $site,
		)
	);
	register_rest_route(
		'ndm/v1',
		'/chat/(?P<id>\d+)/close',
		array(
			'methods'             => 'POST',
			'callback'            => 'ndm_headless_chat_close',
			'permission_callback' => $site,
		)
	);
	register_rest_route(
		'ndm/v1',
		'/chat/admin/chats',
		array(
			'methods'             => 'GET',
			'callback'            => 'ndm_headless_chat_admin_list',
			'permission_callback' => 'ndm_headless_chat_can_operate',
		)
	);
	register_rest_route(
		'ndm/v1',
		'/chat/admin/chats/(?P<id>\d+)',
		array(
			'methods'             => 'GET',
			'callback'            => 'ndm_headless_chat_admin_one',
			'permission_callback' => 'ndm_headless_chat_can_operate',
		)
	);
	register_rest_route(
		'ndm/v1',
		'/chat/admin/token',
		array(
			'methods'             => 'GET',
			'callback'            => 'ndm_headless_chat_admin_token',
			'permission_callback' => 'ndm_headless_chat_can_operate',
		)
	);
}
add_action( 'rest_api_init', 'ndm_headless_chat_register_routes' );

/**
 * An answer nothing may store.
 *
 * @param mixed $data   Body.
 * @param int   $status HTTP status.
 * @return WP_REST_Response
 */
function ndm_headless_chat_answer( $data, $status = 200 ) {
	$response = rest_ensure_response( $data );
	$response->set_status( $status );
	$response->header( 'Cache-Control', 'no-store' );

	return $response;
}

/**
 * POST /chat/start: opens a chat for a consultation request that was just saved. The visitor's name,
 * concerns and page are read from the request itself, never from the caller.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_chat_start( $request ) {
	global $wpdb;

	$params  = (array) $request->get_json_params();
	$booking = isset( $params['booking'] ) ? absint( $params['booking'] ) : 0;
	$post    = $booking ? get_post( $booking ) : null;

	if ( ! $post || NDM_HEADLESS_BOOKING_TYPE !== $post->post_type ) {
		return new WP_Error( 'ndm_chat_invalid', 'No such consultation request.', array( 'status' => 400 ) );
	}

	$record = (array) get_post_meta( $booking, NDM_HEADLESS_BOOKING_META, true );
	$name   = trim( ( isset( $record['first'] ) ? $record['first'] : '' ) . ' ' . ( isset( $record['last'] ) ? $record['last'] : '' ) );
	$list   = isset( $record['interests'] ) && is_array( $record['interests'] ) ? $record['interests'] : array();

	if ( ! empty( $record['other'] ) ) {
		$list[] = (string) $record['other'];
	}

	$now = ndm_headless_chat_now();
	$t   = ndm_headless_chat_tables();
	$row = array(
		'booking'  => $booking,
		'name'     => mb_substr( $name, 0, 130 ),
		'concerns' => mb_substr( implode( ', ', array_map( 'strval', $list ) ), 0, 600 ),
		'page'     => isset( $record['page'] ) ? mb_substr( (string) $record['page'], 0, 200 ) : '',
		'status'   => 'open',
		'created'  => $now,
		'last_at'  => $now,
	);

	if ( ! $wpdb->insert( $t['chats'], $row ) ) {
		return new WP_Error( 'ndm_chat_failed', 'The chat could not be opened.', array( 'status' => 500 ) );
	}

	return ndm_headless_chat_answer( ndm_headless_chat_shape( ndm_headless_chat_row( (int) $wpdb->insert_id ) ), 201 );
}

/**
 * POST /chat/messages: keeps one message. The site made the message's ID, so sending it twice keeps it once.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_chat_keep( $request ) {
	global $wpdb;

	$params = (array) $request->get_json_params();
	$chat   = isset( $params['chat'] ) ? absint( $params['chat'] ) : 0;
	$uid    = isset( $params['id'] ) && is_string( $params['id'] ) ? $params['id'] : '';
	$from   = isset( $params['from'] ) ? $params['from'] : '';
	$text   = isset( $params['text'] ) && is_string( $params['text'] ) ? trim( $params['text'] ) : '';
	$at     = isset( $params['at'] ) ? absint( $params['at'] ) : 0;
	$row    = $chat ? ndm_headless_chat_row( $chat ) : null;

	if ( ! $row || ! preg_match( '/^[A-Za-z0-9-]{8,40}$/', $uid ) || ! in_array( $from, array( 'visitor', 'operator' ), true ) || '' === $text || mb_strlen( $text ) > NDM_HEADLESS_CHAT_TEXT ) {
		return new WP_Error( 'ndm_chat_invalid', 'The message could not be kept.', array( 'status' => 400 ) );
	}

	if ( 'open' !== $row->status ) {
		return new WP_Error( 'ndm_chat_closed', 'This chat has ended.', array( 'status' => 409 ) );
	}

	$t  = ndm_headless_chat_tables();
	$at = $at ? $at : ndm_headless_chat_now();

	// phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	$kept = $wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$t['messages']} (uid, chat, sender, operator, body, at) VALUES (%s, %d, %s, %d, %s, %d)", $uid, $chat, $from, 'operator' === $from && isset( $params['operator'] ) ? absint( $params['operator'] ) : 0, $text, $at ) );

	if ( false === $kept ) {
		return new WP_Error( 'ndm_chat_failed', 'The message could not be kept.', array( 'status' => 500 ) );
	}

	if ( $kept ) {
		$wpdb->update(
			$t['chats'],
			array(
				'last_at'   => $at,
				'last_text' => mb_substr( $text, 0, 160 ),
				'last_from' => $from,
			),
			array( 'id' => $chat )
		);
	}

	return ndm_headless_chat_answer( array( 'kept' => true ), 201 );
}

/**
 * GET /chat/<id>/messages: one chat's state and messages, for the visitor's window after a dropped connection.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_chat_read( $request ) {
	$row = ndm_headless_chat_row( absint( $request['id'] ) );

	if ( ! $row ) {
		return new WP_Error( 'ndm_chat_missing', 'No such chat.', array( 'status' => 404 ) );
	}

	return ndm_headless_chat_answer(
		array(
			'status'   => (string) $row->status,
			'messages' => ndm_headless_chat_messages( (int) $row->id ),
		)
	);
}

/**
 * POST /chat/<id>/close: ends a chat.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_chat_close( $request ) {
	global $wpdb;

	$row = ndm_headless_chat_row( absint( $request['id'] ) );

	if ( ! $row ) {
		return new WP_Error( 'ndm_chat_missing', 'No such chat.', array( 'status' => 404 ) );
	}

	$t = ndm_headless_chat_tables();
	$wpdb->update( $t['chats'], array( 'status' => 'closed' ), array( 'id' => (int) $row->id ) );

	return ndm_headless_chat_answer( array( 'closed' => true ) );
}

/**
 * GET /chat/admin/chats: the open chats, newest activity first, then the latest ended ones.
 *
 * @return WP_REST_Response
 */
function ndm_headless_chat_admin_list() {
	global $wpdb;

	$t      = ndm_headless_chat_tables();
	$open   = $wpdb->get_results( "SELECT * FROM {$t['chats']} WHERE status = 'open' ORDER BY last_at DESC LIMIT 100" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	$closed = $wpdb->get_results( "SELECT * FROM {$t['chats']} WHERE status <> 'open' ORDER BY last_at DESC LIMIT 30" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared

	return ndm_headless_chat_answer( array( 'chats' => array_map( 'ndm_headless_chat_shape', array_merge( (array) $open, (array) $closed ) ) ) );
}

/**
 * GET /chat/admin/chats/<id>: one chat with its messages and the link to its consultation request.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_chat_admin_one( $request ) {
	$row = ndm_headless_chat_row( absint( $request['id'] ) );

	if ( ! $row ) {
		return new WP_Error( 'ndm_chat_missing', 'No such chat.', array( 'status' => 404 ) );
	}

	$chat            = ndm_headless_chat_shape( $row );
	$chat['request'] = $row->booking && current_user_can( NDM_HEADLESS_BOOKING_CAP ) ? (string) get_edit_post_link( (int) $row->booking, 'raw' ) : '';

	return ndm_headless_chat_answer(
		array(
			'chat'     => $chat,
			'messages' => ndm_headless_chat_messages( (int) $row->id ),
		)
	);
}

/**
 * The signed-in operator's pass for the real-time connection: "o.<user>.<expires>.<signature>", signed with
 * the secret the two servers share. It names the user only; the site checks the signature and the time.
 *
 * @return string Empty when the secret is not set.
 */
function ndm_headless_chat_pass() {
	$secret = ndm_headless_setting( 'NDM_REVALIDATE_SECRET' );

	if ( strlen( $secret ) < 32 ) {
		return '';
	}

	$body = 'o.' . get_current_user_id() . '.' . ( time() + NDM_HEADLESS_CHAT_PASS );

	return $body . '.' . hash_hmac( 'sha256', $body, $secret );
}

/**
 * GET /chat/admin/token.
 *
 * @return WP_REST_Response
 */
function ndm_headless_chat_admin_token() {
	return ndm_headless_chat_answer( array( 'token' => ndm_headless_chat_pass() ) );
}

/**
 * The Live Chat screen's place in the menu.
 */
function ndm_headless_chat_menu() {
	add_menu_page( 'Live Chat', 'Live Chat', NDM_HEADLESS_CHAT_CAP, 'ndm-chat', 'ndm_headless_chat_screen', 'dashicons-format-chat', 26 );
}
add_action( 'admin_menu', 'ndm_headless_chat_menu' );

/**
 * The screen's script and styles.
 *
 * @param string $hook The current admin page.
 */
function ndm_headless_chat_assets( $hook ) {
	if ( 'toplevel_page_ndm-chat' !== $hook ) {
		return;
	}

	$dir = NDM_HEADLESS_DIR . '/assets/';
	$url = WPMU_PLUGIN_URL . '/ndm-headless/assets/';

	wp_enqueue_style( 'ndm-chat-admin', $url . 'chat-admin.css', array(), (string) filemtime( $dir . 'chat-admin.css' ) );
	wp_enqueue_script( 'ndm-chat-admin', $url . 'chat-admin.js', array(), (string) filemtime( $dir . 'chat-admin.js' ), true );
	wp_add_inline_script(
		'ndm-chat-admin',
		'window.NDM_CHAT = ' . wp_json_encode(
			array(
				'rest'  => esc_url_raw( rest_url( 'ndm/v1/chat/admin/' ) ),
				'nonce' => wp_create_nonce( 'wp_rest' ),
				'site'  => untrailingslashit( ndm_headless_frontend_url() ),
				'token' => ndm_headless_chat_pass(),
				'max'   => NDM_HEADLESS_CHAT_TEXT,
			)
		) . ';',
		'before'
	);
}
add_action( 'admin_enqueue_scripts', 'ndm_headless_chat_assets' );

/**
 * The Live Chat screen: the script draws it.
 */
function ndm_headless_chat_screen() {
	?>
	<div class="wrap ndm-chat-wrap">
		<h1 class="wp-heading-inline">Live Chat</h1>
		<span id="ndm-chat-state" class="ndm-chat-state" role="status">Connecting…</span>
		<hr class="wp-header-end">
		<p class="description">Visitors can start a chat after sending the consultation form while this screen is open. Keep this tab open to stay available.</p>
		<div id="ndm-chat" class="ndm-chat">
			<aside class="ndm-chat-list" aria-label="Chats">
				<ul id="ndm-chat-items"></ul>
				<p id="ndm-chat-none" class="ndm-chat-none">No chats yet. A new chat appears here with a sound.</p>
			</aside>
			<section class="ndm-chat-main" aria-label="Conversation">
				<header id="ndm-chat-head" class="ndm-chat-head" hidden>
					<div>
						<strong id="ndm-chat-name"></strong>
						<span id="ndm-chat-meta"></span>
					</div>
					<div class="ndm-chat-acts">
						<a id="ndm-chat-request" class="button" target="_blank" rel="noopener" hidden>Consultation request</a>
						<button type="button" id="ndm-chat-end" class="button">End chat</button>
					</div>
				</header>
				<div id="ndm-chat-log" class="ndm-chat-log" aria-live="polite">
					<p class="ndm-chat-pick">Choose a chat on the left.</p>
				</div>
				<form id="ndm-chat-form" class="ndm-chat-form" hidden>
					<textarea id="ndm-chat-text" rows="2" maxlength="<?php echo (int) NDM_HEADLESS_CHAT_TEXT; ?>" placeholder="Type a reply. Enter sends, Shift + Enter starts a new line." aria-label="Your reply"></textarea>
					<button type="submit" class="button button-primary">Send</button>
				</form>
			</section>
		</div>
	</div>
	<?php
}
