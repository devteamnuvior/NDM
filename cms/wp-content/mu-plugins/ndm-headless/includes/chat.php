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
 *   POST /chat/start                 { booking } or { name, page }     Opens a chat for a saved consultation request, or for a
 *                                                                      visitor who gave only a first name (no form sent).
 *   GET  /chat/settings                                                When the chat is offered: "always" (whenever an operator is
 *                                                                      available) or "clinic" (only during the clinic's hours).
 *   POST /chat/operator/settings     { operator, hours }               An operator changes that.
 *   POST /chat/messages              { chat, id, from, operator, text, at }   Keeps one message (safe to repeat).
 *   GET  /chat/<id>/messages                                           The messages of one chat (the visitor's reconnect).
 *   POST /chat/<id>/close                                              Ends a chat.
 *   POST /chat/<id>/alert                                              A visitor has waited a minute with no reply: emails the
 *                                                                      operators once (no chat text in the email).
 *   POST /chat/operator/sign-in      { login, password }   The operators' own page on the site (/operator): checks a
 *                                    WordPress user's password and that the user may chat. Answers the user's ID and name.
 *   GET  /chat/operator/chats        ?operator=<user>      Open chats and the latest ended ones, for that page.
 *   GET  /chat/operator/chats/<id>   ?operator=<user>      One chat with its messages and the visitor's phone and email.
 *   GET  /chat/operator/replies      ?operator=<user>      The operators' saved quick replies.
 *   POST /chat/operator/replies      { operator, replies } Saves them (the whole list).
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
const NDM_HEADLESS_CHAT_VERSION = '3';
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
			alerted tinyint(1) unsigned NOT NULL DEFAULT 0,
			taken_by bigint(20) unsigned NOT NULL DEFAULT 0,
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
			action varchar(10) NOT NULL DEFAULT '',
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
		// The operator who wrote the first reply: shown to the others so two do not answer one visitor.
		'takenBy'  => isset( $row->taken_by ) ? (int) $row->taken_by : 0,
		'takenName' => ndm_headless_chat_operator_name( isset( $row->taken_by ) ? (int) $row->taken_by : 0 ),
	);
}

/**
 * An operator's name as the other operators see it.
 *
 * @param int $id WordPress user ID.
 * @return string
 */
function ndm_headless_chat_operator_name( $id ) {
	$user = $id ? get_userdata( $id ) : false;

	return $user ? (string) $user->display_name : '';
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
	$rows = $wpdb->get_results( $wpdb->prepare( "SELECT uid, sender, body, action, at FROM {$t['messages']} WHERE chat = %d ORDER BY at ASC, id ASC LIMIT 500", $id ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	$out  = array();

	foreach ( (array) $rows as $row ) {
		$message = array(
			'id'   => (string) $row->uid,
			'from' => (string) $row->sender,
			'text' => (string) $row->body,
			'at'   => (int) $row->at,
		);

		// "book": the operator sent the button that opens the clinic's booking calendar.
		if ( '' !== (string) $row->action ) {
			$message['action'] = (string) $row->action;
		}

		$out[] = $message;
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
		'/chat/(?P<id>\d+)/alert',
		array(
			'methods'             => 'POST',
			'callback'            => 'ndm_headless_chat_alert',
			'permission_callback' => $site,
		)
	);
	register_rest_route(
		'ndm/v1',
		'/chat/settings',
		array(
			'methods'             => 'GET',
			'callback'            => 'ndm_headless_chat_settings_read',
			'permission_callback' => $site,
		)
	);
	register_rest_route(
		'ndm/v1',
		'/chat/operator/settings',
		array(
			'methods'             => 'POST',
			'callback'            => 'ndm_headless_chat_settings_save',
			'permission_callback' => $site,
		)
	);
	register_rest_route(
		'ndm/v1',
		'/chat/operator/replies',
		array(
			array(
				'methods'             => 'GET',
				'callback'            => 'ndm_headless_chat_replies_read',
				'permission_callback' => $site,
			),
			array(
				'methods'             => 'POST',
				'callback'            => 'ndm_headless_chat_replies_save',
				'permission_callback' => $site,
			),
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

	// A chat started from the site's chat button, with no form sent: only the first name the visitor typed.
	if ( ! $booking ) {
		$name = isset( $params['name'] ) && is_string( $params['name'] ) ? trim( wp_strip_all_tags( $params['name'] ) ) : '';
		$page = isset( $params['page'] ) && is_string( $params['page'] ) ? $params['page'] : '';

		if ( '' === $name || mb_strlen( $name ) > 60 ) {
			return new WP_Error( 'ndm_chat_invalid', 'A first name is needed.', array( 'status' => 400 ) );
		}

		$now = ndm_headless_chat_now();
		$t   = ndm_headless_chat_tables();
		$new = array(
			'booking'  => 0,
			'name'     => $name,
			'concerns' => '',
			'page'     => preg_match( '#^/[\w\-./]*$#', $page ) ? mb_substr( $page, 0, 200 ) : '',
			'status'   => 'open',
			'created'  => $now,
			'last_at'  => $now,
		);

		if ( ! $wpdb->insert( $t['chats'], $new ) ) {
			return new WP_Error( 'ndm_chat_failed', 'The chat could not be opened.', array( 'status' => 500 ) );
		}

		return ndm_headless_chat_answer( ndm_headless_chat_shape( ndm_headless_chat_row( (int) $wpdb->insert_id ) ), 201 );
	}

	$post = get_post( $booking );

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
	$operator = 'operator' === $from && isset( $params['operator'] ) ? absint( $params['operator'] ) : 0;
	$action   = 'operator' === $from && isset( $params['action'] ) && 'book' === $params['action'] ? 'book' : '';

	// phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	$kept = $wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$t['messages']} (uid, chat, sender, operator, body, action, at) VALUES (%s, %d, %s, %d, %s, %s, %d)", $uid, $chat, $from, $operator, $text, $action, $at ) );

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

	// The first operator to reply takes the chat.
	$taken = isset( $row->taken_by ) ? (int) $row->taken_by : 0;

	if ( $kept && $operator && ! $taken ) {
		$wpdb->update( $t['chats'], array( 'taken_by' => $operator ), array( 'id' => $chat ) );
		$taken = $operator;
	}

	return ndm_headless_chat_answer(
		array(
			'kept'      => true,
			'takenBy'   => $taken,
			'takenName' => ndm_headless_chat_operator_name( $taken ),
		),
		201
	);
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

	$chat = ndm_headless_chat_shape( $row );

	// How to reach the visitor if the chat drops: from their consultation request, for signed-in operators only.
	$record        = $row->booking ? (array) get_post_meta( (int) $row->booking, NDM_HEADLESS_BOOKING_META, true ) : array();
	$chat['phone'] = isset( $record['phone'] ) ? (string) $record['phone'] : '';
	$chat['email'] = isset( $record['email'] ) ? (string) $record['email'] : '';
	$chat['via']   = isset( $record['via'] ) && is_array( $record['via'] ) ? array_values( array_map( 'strval', $record['via'] ) ) : array();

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

	if ( true !== $may ) {
		return $may;
	}

	$id   = absint( $request->get_param( 'operator' ) );
	$list = ndm_headless_chat_admin_list()->get_data();

	// Who is asking, so the page can tell "you" from another operator.
	$list['operator'] = array(
		'id'   => $id,
		'name' => ndm_headless_chat_operator_name( $id ),
	);

	return ndm_headless_chat_answer( $list );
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

/**
 * Who is emailed when a visitor waits in the chat with no reply: NDM_CHAT_ALERT_TO (wp-config constant or
 * environment; several separated by commas, "off" = nobody), else every user with the role "Chat Operator",
 * else the addresses that get the consultation requests.
 *
 * @return string[]
 */
function ndm_headless_chat_alert_to() {
	$setting = ndm_headless_setting( 'NDM_CHAT_ALERT_TO' );

	if ( 'off' === strtolower( $setting ) ) {
		return array();
	}

	if ( '' !== $setting ) {
		return array_values( array_filter( array_map( 'sanitize_email', explode( ',', $setting ) ), 'is_email' ) );
	}

	$to = array();

	foreach ( get_users( array( 'role' => NDM_HEADLESS_CHAT_ROLE, 'fields' => array( 'user_email' ) ) ) as $user ) {
		if ( is_email( $user->user_email ) ) {
			$to[] = $user->user_email;
		}
	}

	return $to ? array_values( array_unique( $to ) ) : ndm_headless_booking_notify_to();
}

/**
 * POST /chat/<id>/alert: the site asks this a minute after a chat opened. If the chat is still open and no
 * operator has written in it, the operators are emailed, once per chat. The email names the visitor and their
 * concern and links to the operators' page; it never carries what was written in the chat.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_chat_alert( $request ) {
	global $wpdb;

	$row = ndm_headless_chat_row( absint( $request['id'] ) );

	if ( ! $row ) {
		return new WP_Error( 'ndm_chat_missing', 'No such chat.', array( 'status' => 404 ) );
	}

	$t       = ndm_headless_chat_tables();
	$replied = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$t['messages']} WHERE chat = %d AND sender = 'operator'", (int) $row->id ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	$to      = ndm_headless_chat_alert_to();

	if ( 'open' !== $row->status || ! empty( $row->alerted ) || $replied || ! $to ) {
		return ndm_headless_chat_answer( array( 'sent' => false ) );
	}

	// Marked first, so two requests at once cannot both send.
	$wpdb->update( $t['chats'], array( 'alerted' => 1 ), array( 'id' => (int) $row->id ) );

	$page  = untrailingslashit( ndm_headless_frontend_url() ) . '/operator';
	$lines = array(
		'A website visitor is waiting in the live chat and nobody has replied yet.',
		'',
		'Visitor: ' . $row->name,
		'Asked about: ' . ( '' !== $row->concerns ? $row->concerns : 'Not given' ),
		'',
		'Open the live chat to reply: ' . $page,
		'',
		'If nobody is available, the visitor has been told the clinic will contact them within one business day: their consultation request is in WordPress as usual.',
	);

	$sent = (bool) wp_mail( $to, 'A visitor is waiting in the live chat: ' . $row->name, implode( "\n", $lines ), array( 'Content-Type: text/plain; charset=UTF-8' ) );

	return ndm_headless_chat_answer( array( 'sent' => $sent ) );
}

/**
 * The "Live chat" box on a consultation request (wp-admin): what was written in the chats that followed it.
 */
function ndm_headless_chat_booking_box_add() {
	add_meta_box( 'ndm-booking-chat', 'Live chat', 'ndm_headless_chat_booking_box', NDM_HEADLESS_BOOKING_TYPE, 'normal', 'default' );
}
add_action( 'add_meta_boxes_' . NDM_HEADLESS_BOOKING_TYPE, 'ndm_headless_chat_booking_box_add', 20 );

/**
 * Draws the box. Everything is escaped: the text is what a visitor typed.
 *
 * @param WP_Post $post The consultation request.
 */
function ndm_headless_chat_booking_box( $post ) {
	global $wpdb;

	$t     = ndm_headless_chat_tables();
	$chats = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$t['chats']} WHERE booking = %d ORDER BY id ASC", (int) $post->ID ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared

	if ( ! $chats ) {
		echo '<p>This visitor did not start a live chat.</p>';
		return;
	}

	foreach ( $chats as $chat ) {
		$messages = ndm_headless_chat_messages( (int) $chat->id );

		printf(
			'<p><strong>Chat started %s</strong> (%s)</p>',
			esc_html( wp_date( 'M j, Y, g:i a', (int) floor( (int) $chat->created / 1000 ) ) ),
			'open' === $chat->status ? 'still open' : 'ended'
		);

		if ( ! $messages ) {
			echo '<p>No messages were written.</p>';
			continue;
		}

		echo '<table class="widefat striped" style="margin-bottom:14px"><tbody>';

		foreach ( $messages as $message ) {
			printf(
				'<tr><td style="width:90px;white-space:nowrap">%s</td><td style="width:90px"><strong>%s</strong></td><td style="white-space:pre-wrap">%s</td></tr>',
				esc_html( wp_date( 'g:i a', (int) floor( $message['at'] / 1000 ) ) ),
				'operator' === $message['from'] ? 'Clinic' : 'Visitor',
				esc_html( $message['text'] )
			);
		}

		echo '</tbody></table>';
	}
}

/**
 * The operators' saved quick replies: one list for all of them, in the option ndm_chat_replies.
 *
 * @return string[]
 */
function ndm_headless_chat_replies() {
	$saved = get_option( 'ndm_chat_replies', array() );

	return is_array( $saved ) ? array_values( array_filter( array_map( 'strval', $saved ), 'strlen' ) ) : array();
}

/**
 * GET /chat/operator/replies.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_chat_replies_read( $request ) {
	$may = ndm_headless_chat_operator_check( $request );

	return true === $may ? ndm_headless_chat_answer( array( 'replies' => ndm_headless_chat_replies() ) ) : $may;
}

/**
 * POST /chat/operator/replies: saves the whole list (at most 30 replies of up to 500 characters, plain text).
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_chat_replies_save( $request ) {
	$params = (array) $request->get_json_params();
	$request->set_param( 'operator', isset( $params['operator'] ) ? $params['operator'] : 0 );
	$may = ndm_headless_chat_operator_check( $request );

	if ( true !== $may ) {
		return $may;
	}

	$list = array();

	foreach ( isset( $params['replies'] ) && is_array( $params['replies'] ) ? $params['replies'] : array() as $reply ) {
		$text = is_string( $reply ) ? trim( wp_strip_all_tags( $reply ) ) : '';

		if ( '' !== $text && mb_strlen( $text ) <= 500 && ! in_array( $text, $list, true ) ) {
			$list[] = $text;
		}

		if ( count( $list ) >= 30 ) {
			break;
		}
	}

	update_option( 'ndm_chat_replies', $list, false );

	return ndm_headless_chat_answer( array( 'replies' => $list ) );
}

/**
 * When the chat is offered to visitors: "always" (whenever an operator is available) or "clinic" (only during
 * the clinic's opening hours, which the site knows). One setting for all operators, in the option ndm_chat_hours.
 *
 * @return string
 */
function ndm_headless_chat_hours() {
	return 'clinic' === get_option( 'ndm_chat_hours', 'always' ) ? 'clinic' : 'always';
}

/**
 * GET /chat/settings.
 *
 * @return WP_REST_Response
 */
function ndm_headless_chat_settings_read() {
	return ndm_headless_chat_answer( array( 'hours' => ndm_headless_chat_hours() ) );
}

/**
 * POST /chat/operator/settings.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_chat_settings_save( $request ) {
	$params = (array) $request->get_json_params();
	$request->set_param( 'operator', isset( $params['operator'] ) ? $params['operator'] : 0 );
	$may = ndm_headless_chat_operator_check( $request );

	if ( true !== $may ) {
		return $may;
	}

	update_option( 'ndm_chat_hours', isset( $params['hours'] ) && 'clinic' === $params['hours'] ? 'clinic' : 'always', false );

	return ndm_headless_chat_settings_read();
}
