<?php
/**
 * Live chat between a website visitor and the clinic's operators (user, 2026-11-29).
 *
 * A chat starts after the "Book a free consultation" form was sent, while at least one operator has the
 * Live Chat screen open. Messages travel in real time through the Next.js server (it keeps one open
 * connection to the visitor and to every operator); WordPress is where they are kept and where operators
 * are defined:
 *
 *   <site>/operator              The operators' page, on the site (its sign-in checks the capability ndm_chat).
 *                                wp-admin has no chat screen (user, 2026-11-29): operators work on that page only.
 *   Role "Chat Operator"         Give it to a user under Users: it carries ndm_chat. Administrators have it too.
 *
 * Routes under ndm/v1, all for the Next.js server only (shared secret, as bookings.php):
 *
 *   POST /chat/start                 { booking }                       Opens a chat for a saved consultation request.
 *   POST /chat/messages              { chat, id, from, operator, text, at }   Keeps one message (safe to repeat).
 *   GET  /chat/<id>/messages                                           The messages of one chat (the visitor's reconnect).
 *   POST /chat/<id>/close                                              Ends a chat.
 *   POST /chat/operator/sign-in      { login, password }   The operators' own page on the site (/operator): checks a
 *                                    WordPress user's password and that the user may chat. Answers the user's ID and name.
 *   GET  /chat/operator/chats        ?operator=<user>      Open chats and the latest ended ones, for that page.
 *   GET  /chat/operator/chats/<id>   ?operator=<user>      One chat with its messages, for that page.
 *
 * The three /chat/operator routes are for the Next.js server too (shared secret): the site keeps the operator's
 * sign-in in its own cookie, and WordPress checks on every list or chat read that the user may still chat.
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
		'/chat/operator/sign-in',
		array(
			'methods'             => 'POST',
			'callback'            => 'ndm_headless_chat_operator_sign_in',
			'permission_callback' => $site,
		)
	);
	register_rest_route(
		'ndm/v1',
		'/chat/operator/chats',
		array(
			'methods'             => 'GET',
			'callback'            => 'ndm_headless_chat_operator_list',
			'permission_callback' => $site,
		)
	);
	register_rest_route(
		'ndm/v1',
		'/chat/operator/chats/(?P<id>\d+)',
		array(
			'methods'             => 'GET',
			'callback'            => 'ndm_headless_chat_operator_one',
			'permission_callback' => $site,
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

	// One open chat per request: asking twice (a second tap, a reload) answers the chat that is already open.
	$open = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$t['chats']} WHERE booking = %d AND status = 'open' ORDER BY id DESC LIMIT 1", $booking ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared

	if ( $open ) {
		return ndm_headless_chat_answer( ndm_headless_chat_shape( $open ) );
	}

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
 * The open chats, newest activity first, then the latest ended ones.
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
 * One chat with its messages.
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

	return ndm_headless_chat_answer(
		array(
			'chat'     => $chat,
			'messages' => ndm_headless_chat_messages( (int) $row->id ),
		)
	);
}

/**
 * POST /chat/operator/sign-in: the sign-in of the operators' page on the site. The same answer for a wrong
 * name, a wrong password and a user who may not chat, so nothing is learned from it.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_chat_operator_sign_in( $request ) {
	$params   = (array) $request->get_json_params();
	$login    = isset( $params['login'] ) && is_string( $params['login'] ) ? trim( $params['login'] ) : '';
	$password = isset( $params['password'] ) && is_string( $params['password'] ) ? $params['password'] : '';
	$refused  = new WP_Error( 'ndm_chat_sign_in', 'The name or password is not right.', array( 'status' => 401 ) );

	if ( '' === $login || '' === $password || strlen( $login ) > 120 || strlen( $password ) > 300 ) {
		return $refused;
	}

	$user = wp_authenticate( $login, $password );

	if ( is_wp_error( $user ) || ! user_can( $user, NDM_HEADLESS_CHAT_CAP ) ) {
		return $refused;
	}

	return ndm_headless_chat_answer(
		array(
			'id'   => (int) $user->ID,
			'name' => (string) $user->display_name,
		)
	);
}

/**
 * Whether the user the site names may (still) chat.
 *
 * @param WP_REST_Request $request Request.
 * @return true|WP_Error
 */
function ndm_headless_chat_operator_check( $request ) {
	$id = absint( $request->get_param( 'operator' ) );

	if ( ! $id || ! user_can( $id, NDM_HEADLESS_CHAT_CAP ) ) {
		return new WP_Error( 'ndm_chat_operator', 'This user may not chat.', array( 'status' => 403 ) );
	}

	return true;
}

/**
 * GET /chat/operator/chats.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_chat_operator_list( $request ) {
	$may = ndm_headless_chat_operator_check( $request );

	return true === $may ? ndm_headless_chat_admin_list() : $may;
}

/**
 * GET /chat/operator/chats/<id>.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_chat_operator_one( $request ) {
	$may = ndm_headless_chat_operator_check( $request );

	return true === $may ? ndm_headless_chat_admin_one( $request ) : $may;
}
