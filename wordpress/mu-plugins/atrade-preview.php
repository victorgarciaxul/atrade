<?php
/**
 * Plugin Name: Andalucía TRADE – Enlaces y vista previa en la web
 * Description: Lleva "Ver entrada" a /article/<slug> y "Vista previa" a /preview con un enlace firmado y con caducidad.
 *
 * Instalación: copiar este fichero en wp-content/mu-plugins/. No necesita
 * configuración: la firma usa las claves secretas del propio wp-config.php.
 */

if (!defined('ABSPATH')) {
    exit;
}

/** Validez de un enlace de vista previa, en segundos. */
const ATRADE_PREVIEW_TTL = DAY_IN_SECONDS;

function atrade_preview_signature($id, $exp) {
    return hash_hmac('sha256', 'atrade-preview|' . (int) $id . '|' . (int) $exp, wp_salt('auth'));
}

function atrade_preview_url($id) {
    $exp = time() + ATRADE_PREVIEW_TTL;
    return add_query_arg(
        array('id' => (int) $id, 'exp' => $exp, 'sig' => atrade_preview_signature($id, $exp)),
        home_url('/preview')
    );
}

// Enlace de las entradas publicadas ("Ver entrada", enlace permanente): en la
// web viven en /article/<slug>, no en /<slug> como las genera WordPress. Con
// $leavename el editor pide la plantilla del enlace permanente y no se toca.
add_filter('post_link', function ($link, $post, $leavename) {
    if ($leavename || $post->post_type !== 'post' || $post->post_status !== 'publish' || !$post->post_name) {
        return $link;
    }
    return home_url('/article/' . $post->post_name);
}, 99, 3);

// Vista previa desde el listado de entradas y de cambios sin publicar.
add_filter('preview_post_link', function ($link, $post) {
    if (!$post || $post->post_type !== 'post') {
        return $link;
    }
    return atrade_preview_url($post->ID);
}, 99, 2);

// En los borradores, el editor de bloques construye la vista previa a partir de
// "link" (no usa el filtro anterior). Solo para quien puede editar la entrada.
add_filter('rest_prepare_post', function ($response, $post, $request) {
    if ($request['context'] === 'edit'
        && $post->post_status !== 'publish'
        && current_user_can('edit_post', $post->ID)) {
        $data = $response->get_data();
        $data['link'] = atrade_preview_url($post->ID);
        $response->set_data($data);
    }
    return $response;
}, 99, 3);

// La web pide aquí el contenido del borrador; solo responde con una firma válida.
add_action('rest_api_init', function () {
    register_rest_route('atrade/v1', '/preview', array(
        'methods'             => 'GET',
        'permission_callback' => function ($request) {
            $id  = (int) $request['id'];
            $exp = (int) $request['exp'];
            if ($id <= 0 || $exp < time()) {
                return false;
            }
            return hash_equals(atrade_preview_signature($id, $exp), (string) $request['sig']);
        },
        'callback'            => 'atrade_preview_post',
    ));
});

/** Devuelve la entrada con la misma forma que /wp/v2/posts?_embed, que es lo que entiende la web. */
function atrade_preview_post($request) {
    $post = get_post((int) $request['id']);
    if (!$post || $post->post_type !== 'post' || $post->post_status === 'trash') {
        return new WP_Error('atrade_not_found', 'Entrada no encontrada', array('status' => 404));
    }

    // En una entrada publicada, los cambios sin publicar están en el autoguardado.
    $source = $post;
    if ($post->post_status === 'publish') {
        $autosave = wp_get_post_autosave($post->ID);
        if ($autosave && strtotime($autosave->post_modified_gmt) > strtotime($post->post_modified_gmt)) {
            $source = $autosave;
        }
    }

    $GLOBALS['post'] = $post;
    setup_postdata($post);
    $content = apply_filters('the_content', $source->post_content);
    wp_reset_postdata();

    $terms = array();
    foreach (get_the_category($post->ID) as $category) {
        $terms[] = array(
            'id'       => $category->term_id,
            'name'     => $category->name,
            'slug'     => $category->slug,
            'taxonomy' => 'category',
        );
    }
    $image = get_the_post_thumbnail_url($post, 'full');

    $response = new WP_REST_Response(array(
        'id'        => $post->ID,
        'slug'      => $post->post_name,
        'date'      => mysql_to_rfc3339($post->post_date),
        'title'     => array('rendered' => apply_filters('the_title', $source->post_title, $post->ID)),
        'excerpt'   => array('rendered' => $source->post_excerpt),
        'content'   => array('rendered' => $content),
        '_embedded' => array(
            'author'           => array(array('name' => get_the_author_meta('display_name', $post->post_author))),
            'wp:featuredmedia' => $image ? array(array('source_url' => $image)) : array(),
            'wp:term'          => array($terms),
        ),
    ));
    $response->header('Cache-Control', 'no-store');
    return $response;
}
