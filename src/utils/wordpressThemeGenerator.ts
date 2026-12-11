import JSZip from 'jszip';
import { FanPoll, NextMatch, ThemeSettings, WpThemeFile } from '../types/portal';

function escapePhpSingle(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

async function createThemeScreenshotPng(
  siteName: string,
  tagline: string,
  primaryColor: string
): Promise<Uint8Array | null> {
  if (typeof document === 'undefined') return null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Background
    ctx.fillStyle = '#0D1117';
    ctx.fillRect(0, 0, 1200, 900);

    // Tricolor top stripe
    ctx.fillStyle = primaryColor || '#009FE3';
    ctx.fillRect(0, 0, 1200, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 18, 1200, 8);
    ctx.fillStyle = '#0D1117';
    ctx.fillRect(0, 26, 1200, 8);

    // Subtle radial highlight
    const grad = ctx.createRadialGradient(280, 320, 40, 280, 320, 560);
    grad.addColorStop(0, `${primaryColor || '#009FE3'}44`);
    grad.addColorStop(1, 'rgba(13,17,23,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 900);

    // Header bar mockup
    ctx.fillStyle = '#161B22';
    ctx.fillRect(80, 90, 1040, 76);
    ctx.fillStyle = primaryColor || '#009FE3';
    ctx.fillRect(108, 114, 30, 30);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 28px sans-serif';
    ctx.fillText(siteName || 'Grêmio 1903', 154, 138);

    // Editorial Hero card mockup
    ctx.fillStyle = '#161B22';
    ctx.fillRect(80, 196, 660, 460);
    ctx.fillStyle = primaryColor || '#009FE3';
    ctx.fillRect(80, 648, 660, 8);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 56px sans-serif';
    ctx.fillText(siteName || 'Grêmio 1903', 118, 420);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 24px sans-serif';
    const shortTagline = (tagline || 'Tema WordPress Tricolor').slice(0, 54);
    ctx.fillText(shortTagline, 118, 470);

    // Sidebar mockup cards
    ctx.fillStyle = '#161B22';
    ctx.fillRect(770, 196, 350, 215);
    ctx.fillRect(770, 441, 350, 215);

    ctx.fillStyle = primaryColor || '#009FE3';
    ctx.font = '700 20px sans-serif';
    ctx.fillText('PRÓXIMO JOGO', 800, 244);
    ctx.fillText('PAINEL ADMIN WP', 800, 489);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 18px sans-serif';
    ctx.fillText('Grêmio x Adversário', 800, 290);
    ctx.fillText('Cores, Plantão e Widgets', 800, 535);

    // Footer bar
    ctx.fillStyle = '#64748B';
    ctx.font = '500 18px sans-serif';
    ctx.fillText('Tema WordPress Editorial · Painel Personalizado Incluso', 80, 790);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (!blob) return null;
    const buffer = await blob.arrayBuffer();
    return new Uint8Array(buffer);
  } catch {
    return null;
  }
}

export function generateWordPressThemeFiles(
  settings: ThemeSettings,
  nextMatch: NextMatch,
  poll: FanPoll
): WpThemeFile[] {
  const safeSiteName = settings.siteName.trim() || 'Grêmio 1903';
  const safeTagline =
    settings.tagline.trim() ||
    'Notícias, mercado da bola e bastidores do Tricolor Gaúcho';
  const siteNamePhp = escapePhpSingle(safeSiteName);
  const taglinePhp = escapePhpSingle(safeTagline);
  const primaryColorPhp = escapePhpSingle(settings.primaryColor || '#009FE3');
  const breakingTextPhp = escapePhpSingle(settings.breakingText);
  const footerNotePhp = escapePhpSingle(settings.footerNote);

  const styleCss = `/*
Theme Name: ${safeSiteName}
Theme URI: https://gremio1903.com.br
Author: Redação ${safeSiteName}
Author URI: https://gremio1903.com.br
Description: Tema editorial esportivo completo para WordPress baseado no portal Grêmio 1903, com painel de administração personalizado, widgets esportivos e suporte completo a categorias e pesquisa.
Version: 1.0.1
Requires at least: 6.0
Tested up to: 6.7
Requires PHP: 7.4
License: GNU General Public License v2 or later
License URI: http://www.gnu.org/licenses/gpl-2.0.html
Text Domain: gremio-1903
Tags: news, sports, editorial, custom-colors, custom-menu, featured-images, theme-options
*/

/* Folha de estilos principal carregada em assets/css/gremio1903.css */
`;

  const functionsPhp = `<?php
/**
 * Funções principais do tema ${safeSiteName}
 *
 * @package Gremio1903
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'GREMIO1903_VERSION', '1.0.1' );

function gremio1903_setup() {
	load_theme_textdomain( 'gremio-1903', get_template_directory() . '/languages' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'custom-logo', array( 'height' => 48, 'width' => 220, 'flex-width' => true, 'flex-height' => true ) );

	add_image_size( 'gremio1903-hero', 1280, 720, true );
	add_image_size( 'gremio1903-card', 800, 600, true );

	register_nav_menus(
		array(
			'primary' => __( 'Menu Principal (Topo)', 'gremio-1903' ),
			'footer'  => __( 'Menu do Rodapé', 'gremio-1903' ),
		)
	);
}
add_action( 'after_setup_theme', 'gremio1903_setup' );

function gremio1903_scripts() {
	wp_enqueue_style(
		'gremio1903-fonts',
		'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
		array(),
		null
	);
	wp_enqueue_style( 'gremio1903-style', get_stylesheet_uri(), array(), GREMIO1903_VERSION );
	wp_enqueue_style( 'gremio1903-main', get_template_directory_uri() . '/assets/css/gremio1903.css', array( 'gremio1903-fonts' ), GREMIO1903_VERSION );
	wp_enqueue_script( 'gremio1903-app', get_template_directory_uri() . '/assets/js/gremio1903.js', array(), GREMIO1903_VERSION, true );
}
add_action( 'wp_enqueue_scripts', 'gremio1903_scripts' );

function gremio1903_fallback_menu() {
	echo '<ul class="g1903-nav-list">';
	echo '<li><a href="' . esc_url( home_url( '/' ) ) . '">' . esc_html__( 'Capa', 'gremio-1903' ) . '</a></li>';
	$categories = get_categories( array( 'number' => 4, 'orderby' => 'count', 'order' => 'DESC' ) );
	foreach ( $categories as $cat ) {
		echo '<li><a href="' . esc_url( get_category_link( $cat->term_id ) ) . '">' . esc_html( $cat->name ) . '</a></li>';
	}
	echo '</ul>';
}

function gremio1903_widgets_init() {
	register_sidebar(
		array(
			'name'          => __( 'Barra Lateral Principal', 'gremio-1903' ),
			'id'            => 'sidebar-1',
			'description'   => __( 'Widgets exibidos ao lado do feed de notícias.', 'gremio-1903' ),
			'before_widget' => '<section id="%1$s" class="g1903-widget %2$s">',
			'after_widget'  => '</section>',
			'before_title'  => '<h3 class="g1903-widget-title">',
			'after_title'   => '</h3>',
		)
	);
}
add_action( 'widgets_init', 'gremio1903_widgets_init' );

function gremio1903_get_option( $key, $default = '' ) {
	$options  = get_option( 'gremio1903_settings', array() );
	$defaults = gremio1903_default_options();
	if ( isset( $options[ $key ] ) ) {
		return $options[ $key ];
	}
	return isset( $defaults[ $key ] ) ? $defaults[ $key ] : $default;
}

function gremio1903_dynamic_css() {
	$primary   = sanitize_hex_color( gremio1903_get_option( 'primary_color', '${primaryColorPhp}' ) );
	$dark_mode = (bool) gremio1903_get_option( 'dark_mode', ${settings.darkMode ? 'true' : 'false'} );
	$bg        = $dark_mode ? '#0D1117' : '#F8FAFC';
	$surface   = $dark_mode ? '#161B22' : '#FFFFFF';
	$text      = $dark_mode ? '#F1F5F9' : '#0D1117';
	$border    = $dark_mode ? '#262F3D' : '#E2E8F0';
	?>
	<style id="gremio1903-dynamic-vars">
		:root {
			--g1903-primary: <?php echo esc_html( $primary ? $primary : '#009FE3' ); ?>;
			--g1903-canvas: <?php echo esc_html( $bg ); ?>;
			--g1903-surface: <?php echo esc_html( $surface ); ?>;
			--g1903-ink: <?php echo esc_html( $text ); ?>;
			--g1903-border: <?php echo esc_html( $border ); ?>;
		}
	</style>
	<?php
}
add_action( 'wp_head', 'gremio1903_dynamic_css' );

require get_template_directory() . '/inc/admin-panel.php';
`;

  const adminPanelPhp = `<?php
/**
 * Painel de Administração Personalizado — ${safeSiteName}
 * Registra o menu exclusivo no WP Admin com Settings API.
 *
 * @package Gremio1903
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function gremio1903_default_options() {
	return array(
		'site_name'           => '${siteNamePhp}',
		'tagline'             => '${taglinePhp}',
		'primary_color'       => '${primaryColorPhp}',
		'dark_mode'           => ${settings.darkMode ? '1' : '0'},
		'show_breaking'       => ${settings.showBreakingRibbon ? '1' : '0'},
		'breaking_text'       => '${breakingTextPhp}',
		'widget_next_match'   => ${settings.widgets.nextMatch ? '1' : '0'},
		'widget_standings'    => ${settings.widgets.standings ? '1' : '0'},
		'widget_most_read'    => ${settings.widgets.mostRead ? '1' : '0'},
		'widget_fan_poll'     => ${settings.widgets.fanPoll ? '1' : '0'},
		'match_competition'   => '${escapePhpSingle(nextMatch.competition)}',
		'match_round'         => '${escapePhpSingle(nextMatch.round)}',
		'match_opponent'      => '${escapePhpSingle(nextMatch.opponent)}',
		'match_date'          => '${escapePhpSingle(nextMatch.dateLabel)}',
		'match_time'          => '${escapePhpSingle(nextMatch.timeLabel)}',
		'match_stadium'       => '${escapePhpSingle(nextMatch.stadium)}',
		'poll_question'       => '${escapePhpSingle(poll.question)}',
		'footer_note'         => '${footerNotePhp}',
	);
}

function gremio1903_register_admin_menu() {
	add_menu_page(
		__( 'Painel Grêmio 1903', 'gremio-1903' ),
		__( 'Grêmio 1903', 'gremio-1903' ),
		'manage_options',
		'gremio1903-panel',
		'gremio1903_render_admin_page',
		'dashicons-shield',
		3
	);
}
add_action( 'admin_menu', 'gremio1903_register_admin_menu' );

function gremio1903_register_settings() {
	register_setting(
		'gremio1903_options_group',
		'gremio1903_settings',
		array(
			'sanitize_callback' => 'gremio1903_sanitize_options',
		)
	);
}
add_action( 'admin_init', 'gremio1903_register_settings' );

function gremio1903_sanitize_options( $input ) {
	$defaults = gremio1903_default_options();
	$output   = array();

	$output['site_name']         = isset( $input['site_name'] ) ? sanitize_text_field( $input['site_name'] ) : $defaults['site_name'];
	$output['tagline']           = isset( $input['tagline'] ) ? sanitize_text_field( $input['tagline'] ) : $defaults['tagline'];
	$color                       = isset( $input['primary_color'] ) ? sanitize_hex_color( $input['primary_color'] ) : $defaults['primary_color'];
	$output['primary_color']     = $color ? $color : '#009FE3';
	$output['dark_mode']         = ! empty( $input['dark_mode'] ) ? 1 : 0;
	$output['show_breaking']     = ! empty( $input['show_breaking'] ) ? 1 : 0;
	$output['breaking_text']     = isset( $input['breaking_text'] ) ? sanitize_text_field( $input['breaking_text'] ) : $defaults['breaking_text'];
	$output['widget_next_match'] = ! empty( $input['widget_next_match'] ) ? 1 : 0;
	$output['widget_standings']  = ! empty( $input['widget_standings'] ) ? 1 : 0;
	$output['widget_most_read']  = ! empty( $input['widget_most_read'] ) ? 1 : 0;
	$output['widget_fan_poll']   = ! empty( $input['widget_fan_poll'] ) ? 1 : 0;
	$output['match_competition'] = isset( $input['match_competition'] ) ? sanitize_text_field( $input['match_competition'] ) : $defaults['match_competition'];
	$output['match_round']       = isset( $input['match_round'] ) ? sanitize_text_field( $input['match_round'] ) : $defaults['match_round'];
	$output['match_opponent']    = isset( $input['match_opponent'] ) ? sanitize_text_field( $input['match_opponent'] ) : $defaults['match_opponent'];
	$output['match_date']        = isset( $input['match_date'] ) ? sanitize_text_field( $input['match_date'] ) : $defaults['match_date'];
	$output['match_time']        = isset( $input['match_time'] ) ? sanitize_text_field( $input['match_time'] ) : $defaults['match_time'];
	$output['match_stadium']     = isset( $input['match_stadium'] ) ? sanitize_text_field( $input['match_stadium'] ) : $defaults['match_stadium'];
	$output['poll_question']     = isset( $input['poll_question'] ) ? sanitize_text_field( $input['poll_question'] ) : $defaults['poll_question'];
	$output['footer_note']       = isset( $input['footer_note'] ) ? sanitize_textarea_field( $input['footer_note'] ) : $defaults['footer_note'];

	return $output;
}

function gremio1903_admin_enqueue( $hook ) {
	if ( 'toplevel_page_gremio1903-panel' !== $hook ) {
		return;
	}
	wp_enqueue_style( 'wp-color-picker' );
	wp_enqueue_script( 'wp-color-picker' );
}
add_action( 'admin_enqueue_scripts', 'gremio1903_admin_enqueue' );

function gremio1903_render_admin_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$options = wp_parse_args( get_option( 'gremio1903_settings', array() ), gremio1903_default_options() );
	?>
	<div class="wrap gremio1903-admin-wrap">
		<div style="background:#0D1117;color:#fff;padding:24px 28px;border-radius:10px;margin:16px 0 24px;display:flex;justify-content:space-between;align-items:center;">
			<div>
				<h1 style="color:#fff;margin:0;font-size:24px;font-weight:700;"><?php echo esc_html( $options['site_name'] ); ?> — Painel Personalizado</h1>
				<p style="color:#94A3B8;margin:6px 0 0;">Controle identidade visual, plantão de notícias, próximo jogo e widgets da barra lateral.</p>
			</div>
			<a href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank" class="button button-primary" style="background:#009FE3;border-color:#009FE3;padding:6px 16px;height:auto;">Ver Portal ao Vivo</a>
		</div>

		<form method="post" action="options.php" style="background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:24px 28px;max-width:960px;">
			<?php settings_fields( 'gremio1903_options_group' ); ?>
			<h2 style="border-bottom:1px solid #E2E8F0;padding-bottom:10px;">Identidade e Aparência</h2>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="g1903_site_name">Nome do Portal</label></th>
					<td><input name="gremio1903_settings[site_name]" id="g1903_site_name" type="text" value="<?php echo esc_attr( $options['site_name'] ); ?>" class="regular-text" /></td>
				</tr>
				<tr>
					<th scope="row"><label for="g1903_tagline">Slogan Editorial</label></th>
					<td><input name="gremio1903_settings[tagline]" id="g1903_tagline" type="text" value="<?php echo esc_attr( $options['tagline'] ); ?>" class="large-text" /></td>
				</tr>
				<tr>
					<th scope="row"><label for="g1903_primary_color">Cor Principal Tricolor</label></th>
					<td><input name="gremio1903_settings[primary_color]" id="g1903_primary_color" type="text" value="<?php echo esc_attr( $options['primary_color'] ); ?>" class="g1903-color-field" /></td>
				</tr>
				<tr>
					<th scope="row">Modo Noturno da Arena</th>
					<td><label><input name="gremio1903_settings[dark_mode]" type="checkbox" value="1" <?php checked( $options['dark_mode'], 1 ); ?> /> Ativar tema escuro padrão</label></td>
				</tr>
			</table>

			<h2 style="border-bottom:1px solid #E2E8F0;padding-bottom:10px;margin-top:28px;">Plantão Tricolor (Breaking News)</h2>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row">Exibir Faixa Plantão</th>
					<td><label><input name="gremio1903_settings[show_breaking]" type="checkbox" value="1" <?php checked( $options['show_breaking'], 1 ); ?> /> Mostrar faixa de destaque abaixo do topo</label></td>
				</tr>
				<tr>
					<th scope="row"><label for="g1903_breaking_text">Chamada Urgente</label></th>
					<td><input name="gremio1903_settings[breaking_text]" id="g1903_breaking_text" type="text" value="<?php echo esc_attr( $options['breaking_text'] ); ?>" class="large-text" /></td>
				</tr>
			</table>

			<h2 style="border-bottom:1px solid #E2E8F0;padding-bottom:10px;margin-top:28px;">Próximo Jogo &amp; Barra Lateral</h2>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row">Widgets Ativos</th>
					<td>
						<label style="display:block;margin-bottom:6px;"><input name="gremio1903_settings[widget_next_match]" type="checkbox" value="1" <?php checked( $options['widget_next_match'], 1 ); ?> /> Card Próximo Jogo</label>
						<label style="display:block;margin-bottom:6px;"><input name="gremio1903_settings[widget_standings]" type="checkbox" value="1" <?php checked( $options['widget_standings'], 1 ); ?> /> Tabela de Classificação</label>
						<label style="display:block;margin-bottom:6px;"><input name="gremio1903_settings[widget_most_read]" type="checkbox" value="1" <?php checked( $options['widget_most_read'], 1 ); ?> /> Lista Mais Lidas</label>
						<label style="display:block;"><input name="gremio1903_settings[widget_fan_poll]" type="checkbox" value="1" <?php checked( $options['widget_fan_poll'], 1 ); ?> /> Enquete da Torcida</label>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="g1903_match_opponent">Adversário</label></th>
					<td><input name="gremio1903_settings[match_opponent]" id="g1903_match_opponent" type="text" value="<?php echo esc_attr( $options['match_opponent'] ); ?>" class="regular-text" /></td>
				</tr>
				<tr>
					<th scope="row"><label for="g1903_match_competition">Competição &amp; Rodada</label></th>
					<td>
						<input name="gremio1903_settings[match_competition]" type="text" value="<?php echo esc_attr( $options['match_competition'] ); ?>" class="regular-text" />
						<input name="gremio1903_settings[match_round]" type="text" value="<?php echo esc_attr( $options['match_round'] ); ?>" class="small-text" />
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="g1903_match_date">Data, Horário e Estádio</label></th>
					<td>
						<input name="gremio1903_settings[match_date]" type="text" value="<?php echo esc_attr( $options['match_date'] ); ?>" class="regular-text" />
						<input name="gremio1903_settings[match_time]" type="text" value="<?php echo esc_attr( $options['match_time'] ); ?>" class="small-text" />
						<input name="gremio1903_settings[match_stadium]" type="text" value="<?php echo esc_attr( $options['match_stadium'] ); ?>" class="regular-text" />
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="g1903_poll_question">Pergunta da Enquete</label></th>
					<td><input name="gremio1903_settings[poll_question]" id="g1903_poll_question" type="text" value="<?php echo esc_attr( $options['poll_question'] ); ?>" class="large-text" /></td>
				</tr>
				<tr>
					<th scope="row"><label for="g1903_footer_note">Nota Institucional do Rodapé</label></th>
					<td><textarea name="gremio1903_settings[footer_note]" id="g1903_footer_note" rows="3" class="large-text"><?php echo esc_textarea( $options['footer_note'] ); ?></textarea></td>
				</tr>
			</table>

			<?php submit_button( __( 'Salvar Configurações do Grêmio 1903', 'gremio-1903' ) ); ?>
		</form>
	</div>
	<script>
		jQuery(document).ready(function($){
			$('.g1903-color-field').wpColorPicker();
		});
	</script>
	<?php
}
`;

  const headerPhp = `<?php
/**
 * Cabeçalho do Tema ${safeSiteName}
 *
 * @package Gremio1903
 */
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<header class="g1903-header">
	<div class="g1903-container g1903-header-inner">
		<a class="g1903-brand" href="<?php echo esc_url( home_url( '/' ) ); ?>">
			<?php echo esc_html( gremio1903_get_option( 'site_name', '${siteNamePhp}' ) ); ?>
		</a>

		<nav class="g1903-nav" aria-label="<?php esc_attr_e( 'Menu Principal', 'gremio-1903' ); ?>">
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'primary',
					'container'      => false,
					'menu_class'     => 'g1903-nav-list',
					'fallback_cb'    => 'gremio1903_fallback_menu',
				)
			);
			?>
		</nav>

		<div class="g1903-header-actions">
			<a class="g1903-cta" href="<?php echo esc_url( admin_url( 'admin.php?page=gremio1903-panel' ) ); ?>">
				<?php esc_html_e( 'Painel Admin', 'gremio-1903' ); ?>
			</a>
		</div>
	</div>
</header>

<?php if ( gremio1903_get_option( 'show_breaking', 1 ) ) : ?>
<div class="g1903-utility-ribbon">
	<div class="g1903-container g1903-utility-inner">
		<p class="g1903-breaking-line">
			<strong><?php esc_html_e( 'Plantão:', 'gremio-1903' ); ?></strong>
			<?php echo esc_html( gremio1903_get_option( 'breaking_text' ) ); ?>
		</p>
		<?php get_search_form(); ?>
	</div>
</div>
<?php endif; ?>
`;

  const footerPhp = `<?php
/**
 * Rodapé do Tema ${safeSiteName}
 *
 * @package Gremio1903
 */
?>
<footer class="g1903-footer">
	<div class="g1903-container g1903-footer-grid">
		<div>
			<h2 class="g1903-footer-brand"><?php echo esc_html( gremio1903_get_option( 'site_name', '${siteNamePhp}' ) ); ?></h2>
			<p class="g1903-footer-note"><?php echo esc_html( gremio1903_get_option( 'footer_note' ) ); ?></p>
		</div>
		<div class="g1903-footer-links">
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'footer',
					'container'      => false,
					'menu_class'     => 'g1903-footer-menu',
					'fallback_cb'    => false,
				)
			);
			?>
		</div>
	</div>
	<div class="g1903-container g1903-footer-bottom">
		<span>&copy; <?php echo esc_html( date_i18n( 'Y' ) ); ?> <?php echo esc_html( gremio1903_get_option( 'site_name', '${siteNamePhp}' ) ); ?>.</span>
		<span><?php esc_html_e( 'Tema WordPress Tricolor', 'gremio-1903' ); ?></span>
	</div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
`;

  const frontPagePhp = `<?php
/**
 * Página Inicial Editorial — ${safeSiteName}
 *
 * @package Gremio1903
 */

get_header();

$hero_query = new WP_Query(
	array(
		'posts_per_page'      => 3,
		'ignore_sticky_posts' => true,
	)
);
?>

<main class="g1903-main g1903-container">
	<?php if ( $hero_query->have_posts() ) : ?>
	<section class="g1903-hero-grid" aria-label="<?php esc_attr_e( 'Destaques Principais', 'gremio-1903' ); ?>">
		<?php
		$index = 0;
		while ( $hero_query->have_posts() ) :
			$hero_query->the_post();
			if ( 0 === $index ) :
				?>
				<article class="g1903-hero-lead">
					<a href="<?php the_permalink(); ?>" class="g1903-hero-media">
						<?php if ( has_post_thumbnail() ) : the_post_thumbnail( 'gremio1903-hero' ); endif; ?>
						<div class="g1903-hero-scrim">
							<span class="g1903-kicker"><?php echo esc_html( get_the_date() ); ?> · <?php the_author(); ?></span>
							<h1><?php the_title(); ?></h1>
						</div>
					</a>
				</article>
				<div class="g1903-hero-secondary">
				<?php
			else :
				get_template_part( 'template-parts/post-card' );
			endif;
			$index++;
		endwhile;
		if ( $index > 0 ) :
			echo '</div>';
		endif;
		wp_reset_postdata();
		?>
	</section>
	<?php endif; ?>

	<div class="g1903-content-layout">
		<section class="g1903-feed">
			<div class="g1903-section-head">
				<h2><?php esc_html_e( 'Últimas Notícias', 'gremio-1903' ); ?></h2>
			</div>
			<div class="g1903-posts-list">
				<?php
				$feed_query = new WP_Query(
					array(
						'posts_per_page' => 8,
						'offset'         => 3,
					)
				);
				if ( $feed_query->have_posts() ) :
					while ( $feed_query->have_posts() ) :
						$feed_query->the_post();
						get_template_part( 'template-parts/post-card' );
					endwhile;
					wp_reset_postdata();
				else :
					while ( have_posts() ) :
						the_post();
						get_template_part( 'template-parts/post-card' );
					endwhile;
				endif;
				?>
			</div>
		</section>

		<?php get_sidebar(); ?>
	</div>
</main>

<?php get_footer(); ?>
`;

  const indexPhp = `<?php
/**
 * Template padrão de listagem — ${safeSiteName}
 *
 * @package Gremio1903
 */

get_header();
?>
<main class="g1903-main g1903-container">
	<div class="g1903-content-layout">
		<section class="g1903-feed">
			<?php if ( have_posts() ) : ?>
				<div class="g1903-posts-list">
					<?php while ( have_posts() ) : the_post(); ?>
						<?php get_template_part( 'template-parts/post-card' ); ?>
					<?php endwhile; ?>
				</div>
				<?php the_posts_pagination(); ?>
			<?php else : ?>
				<p><?php esc_html_e( 'Nenhuma notícia encontrada.', 'gremio-1903' ); ?></p>
			<?php endif; ?>
		</section>
		<?php get_sidebar(); ?>
	</div>
</main>
<?php get_footer(); ?>
`;

  const singlePhp = `<?php
/**
 * Template de Artigo Completo — ${safeSiteName}
 *
 * @package Gremio1903
 */

get_header();
?>
<main class="g1903-main g1903-container">
	<div class="g1903-content-layout">
		<article <?php post_class( 'g1903-single-article' ); ?>>
			<?php while ( have_posts() ) : the_post(); ?>
				<header class="g1903-single-header">
					<div class="g1903-meta">
						<span><?php the_category( ', ' ); ?></span>
						<span>·</span>
						<span><?php echo esc_html( get_the_date() ); ?></span>
						<span>·</span>
						<span><?php the_author(); ?></span>
					</div>
					<h1 class="g1903-single-title"><?php the_title(); ?></h1>
					<?php if ( has_post_thumbnail() ) : ?>
						<figure class="g1903-single-figure">
							<?php the_post_thumbnail( 'gremio1903-hero' ); ?>
							<?php if ( get_the_post_thumbnail_caption() ) : ?>
								<figcaption><?php echo esc_html( get_the_post_thumbnail_caption() ); ?></figcaption>
							<?php endif; ?>
						</figure>
					<?php endif; ?>
				</header>

				<div class="g1903-prose">
					<?php the_content(); ?>
				</div>

				<?php
				if ( comments_open() || get_comments_number() ) :
					comments_template();
				endif;
				?>
			<?php endwhile; ?>
		</article>
		<?php get_sidebar(); ?>
	</div>
</main>
<?php get_footer(); ?>
`;

  const archivePhp = `<?php
/**
 * Template de Arquivo e Categorias — ${safeSiteName}
 *
 * @package Gremio1903
 */

get_header();
?>
<main class="g1903-main g1903-container">
	<header class="g1903-archive-header">
		<h1><?php the_archive_title(); ?></h1>
		<?php the_archive_description( '<p class="g1903-archive-desc">', '</p>' ); ?>
	</header>
	<div class="g1903-content-layout">
		<section class="g1903-feed">
			<div class="g1903-posts-list">
				<?php while ( have_posts() ) : the_post(); ?>
					<?php get_template_part( 'template-parts/post-card' ); ?>
				<?php endwhile; ?>
			</div>
			<?php the_posts_pagination(); ?>
		</section>
		<?php get_sidebar(); ?>
	</div>
</main>
<?php get_footer(); ?>
`;

  const searchPhp = `<?php
/**
 * Template de Resultados de Busca — ${safeSiteName}
 *
 * @package Gremio1903
 */

get_header();
?>
<main class="g1903-main g1903-container">
	<header class="g1903-archive-header">
		<h1><?php printf( esc_html__( 'Resultados para: %s', 'gremio-1903' ), esc_html( get_search_query() ) ); ?></h1>
	</header>
	<div class="g1903-content-layout">
		<section class="g1903-feed">
			<?php if ( have_posts() ) : ?>
				<div class="g1903-posts-list">
					<?php while ( have_posts() ) : the_post(); ?>
						<?php get_template_part( 'template-parts/post-card' ); ?>
					<?php endwhile; ?>
				</div>
				<?php the_posts_pagination(); ?>
			<?php else : ?>
				<p><?php esc_html_e( 'Nenhuma matéria encontrada para este termo.', 'gremio-1903' ); ?></p>
			<?php endif; ?>
		</section>
		<?php get_sidebar(); ?>
	</div>
</main>
<?php get_footer(); ?>
`;

  const sidebarPhp = `<?php
/**
 * Barra Lateral Esportiva — ${safeSiteName}
 *
 * @package Gremio1903
 */
?>
<aside class="g1903-sidebar">
	<?php if ( gremio1903_get_option( 'widget_next_match', 1 ) ) : ?>
	<section class="g1903-widget g1903-match-widget">
		<h3 class="g1903-widget-title"><?php esc_html_e( 'Próximo Jogo', 'gremio-1903' ); ?></h3>
		<p class="g1903-meta">
			<?php echo esc_html( gremio1903_get_option( 'match_competition' ) ); ?> · <?php echo esc_html( gremio1903_get_option( 'match_round' ) ); ?>
		</p>
		<div class="g1903-match-teams">
			<strong><?php esc_html_e( 'Grêmio', 'gremio-1903' ); ?></strong>
			<span>x</span>
			<strong><?php echo esc_html( gremio1903_get_option( 'match_opponent' ) ); ?></strong>
		</div>
		<p class="g1903-match-info">
			<?php echo esc_html( gremio1903_get_option( 'match_date' ) ); ?> · <?php echo esc_html( gremio1903_get_option( 'match_time' ) ); ?><br>
			<?php echo esc_html( gremio1903_get_option( 'match_stadium' ) ); ?>
		</p>
	</section>
	<?php endif; ?>

	<?php if ( gremio1903_get_option( 'widget_most_read', 1 ) ) : ?>
	<section class="g1903-widget">
		<h3 class="g1903-widget-title"><?php esc_html_e( 'Mais Lidas', 'gremio-1903' ); ?></h3>
		<ol class="g1903-ranked-list">
			<?php
			$recent = new WP_Query( array( 'posts_per_page' => 4, 'ignore_sticky_posts' => true ) );
			while ( $recent->have_posts() ) :
				$recent->the_post();
				?>
				<li><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></li>
				<?php
			endwhile;
			wp_reset_postdata();
			?>
		</ol>
	</section>
	<?php endif; ?>

	<?php if ( gremio1903_get_option( 'widget_fan_poll', 1 ) ) : ?>
	<section class="g1903-widget">
		<h3 class="g1903-widget-title"><?php esc_html_e( 'Enquete da Torcida', 'gremio-1903' ); ?></h3>
		<p><?php echo esc_html( gremio1903_get_option( 'poll_question' ) ); ?></p>
	</section>
	<?php endif; ?>

	<?php if ( is_active_sidebar( 'sidebar-1' ) ) : dynamic_sidebar( 'sidebar-1' ); endif; ?>
</aside>
`;

  const postCardPhp = `<?php
/**
 * Card Editorial de Notícia — ${safeSiteName}
 *
 * @package Gremio1903
 */
?>
<article <?php post_class( 'g1903-card' ); ?>>
	<?php if ( has_post_thumbnail() ) : ?>
	<a href="<?php the_permalink(); ?>" class="g1903-card-thumb">
		<?php the_post_thumbnail( 'gremio1903-card' ); ?>
	</a>
	<?php endif; ?>
	<div class="g1903-card-body">
		<div class="g1903-meta">
			<span><?php the_category( ', ' ); ?></span>
			<span aria-hidden="true">·</span>
			<span><?php echo esc_html( get_the_date() ); ?></span>
		</div>
		<h3 class="g1903-card-title">
			<a href="<?php the_permalink(); ?>"><?php the_title(); ?></a>
		</h3>
		<p class="g1903-card-excerpt"><?php echo esc_html( wp_trim_words( get_the_excerpt(), 22 ) ); ?></p>
	</div>
</article>
`;

  const themeCss = `/* Estilos principais do tema ${safeSiteName} */
:root {
  --g1903-primary: ${settings.primaryColor};
  --g1903-canvas: ${settings.darkMode ? '#0D1117' : '#F8FAFC'};
  --g1903-surface: ${settings.darkMode ? '#161B22' : '#FFFFFF'};
  --g1903-ink: ${settings.darkMode ? '#F1F5F9' : '#0D1117'};
  --g1903-muted: #64748B;
  --g1903-border: ${settings.darkMode ? '#262F3D' : '#E2E8F0'};
}

* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  background: var(--g1903-canvas);
  color: var(--g1903-ink);
  line-height: 1.6;
}

.g1903-container {
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 20px;
}

.g1903-header {
  background: var(--g1903-surface);
  border-bottom: 1px solid var(--g1903-border);
}

.g1903-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  height: 68px;
}

.g1903-brand {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 28px;
  font-weight: 800;
  color: var(--g1903-ink);
  text-decoration: none;
  white-space: nowrap;
}

.g1903-nav-list {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 24px;
}

.g1903-nav-list a {
  text-decoration: none;
  color: var(--g1903-muted);
  font-weight: 600;
  font-size: 14px;
}

.g1903-nav-list a:hover { color: var(--g1903-primary); }

.g1903-cta {
  background: var(--g1903-primary);
  color: #fff;
  padding: 9px 16px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 13px;
  text-decoration: none;
  white-space: nowrap;
}

.g1903-utility-ribbon {
  background: #0D1117;
  color: #fff;
  padding: 10px 0;
  font-size: 13px;
}

.g1903-utility-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.g1903-breaking-line { margin: 0; }
.g1903-breaking-line strong { color: var(--g1903-primary); margin-right: 6px; }

.g1903-main { padding: 32px 20px 64px; }

.g1903-hero-grid {
  display: grid;
  grid-template-columns: 1.45fr 1fr;
  gap: 24px;
  margin-bottom: 40px;
}

.g1903-hero-lead {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  min-height: 420px;
  background: #0D1117;
}

.g1903-hero-media {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 420px;
}

.g1903-hero-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.g1903-hero-scrim {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 28px;
  background: linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.35), transparent);
  color: #fff;
}

.g1903-hero-scrim h1 {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 36px;
  line-height: 1.08;
  margin: 8px 0 0;
}

.g1903-content-layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 32px;
  align-items: start;
}

.g1903-card {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 20px;
  padding: 20px 0;
  border-bottom: 1px solid var(--g1903-border);
}

.g1903-card-thumb img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 8px;
  display: block;
}

.g1903-meta {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: var(--g1903-muted);
}

.g1903-card-title {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 24px;
  line-height: 1.15;
  margin: 6px 0 8px;
}

.g1903-card-title a { color: var(--g1903-ink); text-decoration: none; }
.g1903-card-title a:hover { color: var(--g1903-primary); }

.g1903-widget {
  background: var(--g1903-surface);
  border: 1px solid var(--g1903-border);
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 20px;
}

.g1903-widget-title {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 20px;
  margin: 0 0 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--g1903-border);
}

.g1903-prose { max-width: 68ch; font-size: 16px; line-height: 1.75; }
.g1903-prose p:first-of-type::first-letter {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 52px;
  font-weight: 700;
  float: left;
  line-height: 0.9;
  margin-right: 10px;
  color: var(--g1903-primary);
}

.g1903-footer {
  background: #0D1117;
  color: #CBD5E1;
  padding: 40px 0 24px;
}

.g1903-footer-bottom {
  display: flex;
  justify-content: space-between;
  border-top: 1px solid #1E293B;
  margin-top: 24px;
  padding-top: 16px;
  font-size: 12px;
}

@media (max-width: 960px) {
  .g1903-hero-grid, .g1903-content-layout, .g1903-card { grid-template-columns: 1fr; }
}
`;

  const themeJs = `/**
 * Scripts de interação do tema ${safeSiteName}
 */
document.addEventListener('DOMContentLoaded', function () {
  var links = document.querySelectorAll('.g1903-nav-list a');
  links.forEach(function (link) {
    if (link.href === window.location.href) {
      link.style.color = 'var(--g1903-primary)';
    }
  });
});
`;

  const readmeTxt = `=== ${safeSiteName} ===
Contributors: redacao1903
Requires at least: 6.0
Tested up to: 6.7
Requires PHP: 7.4
License: GPLv2 or later

== Descrição ==
Tema editorial para WordPress desenvolvido para portais de notícias do Grêmio (${safeSiteName}), com layout tricolor em três níveis de destaque, barra lateral esportiva e painel de administração personalizado em WP Admin > Grêmio 1903.

== Instalação ==
1. No painel do WordPress, acesse Aparência > Temas > Adicionar Novo > Enviar Tema.
2. Envie diretamente o arquivo gremio-1903.zip (sem extrair antes).
3. Clique em Ativar.
4. No menu lateral esquerdo do WP Admin, clique em "Grêmio 1903" para configurar cores, plantão de notícias, próximo jogo e widgets.
5. Em Aparência > Menus, associe seus links de categorias ao local "Menu Principal (Topo)".
`;

  return [
    {
      path: 'style.css',
      language: 'css',
      description: 'Cabeçalho obrigatório de registro do tema na raiz do pacote',
      content: styleCss,
    },
    {
      path: 'functions.php',
      language: 'php',
      description: 'Setup do tema, menus, tamanhos de imagem, scripts e CSS dinâmico',
      content: functionsPhp,
    },
    {
      path: 'inc/admin-panel.php',
      language: 'php',
      description: 'Painel de administração personalizado no WP Admin com Settings API',
      content: adminPanelPhp,
    },
    {
      path: 'header.php',
      language: 'php',
      description: 'Cabeçalho tricolor de 3 zonas e faixa de Plantão de Notícias',
      content: headerPhp,
    },
    {
      path: 'footer.php',
      language: 'php',
      description: 'Rodapé editorial com nota institucional e menu secundário',
      content: footerPhp,
    },
    {
      path: 'front-page.php',
      language: 'php',
      description: 'Página inicial com grade hero de 3 destaques + feed + barra lateral',
      content: frontPagePhp,
    },
    {
      path: 'index.php',
      language: 'php',
      description: 'Template obrigatório de listagem principal',
      content: indexPhp,
    },
    {
      path: 'single.php',
      language: 'php',
      description: 'Leitura completa de notícia com capitular editorial e comentários',
      content: singlePhp,
    },
    {
      path: 'archive.php',
      language: 'php',
      description: 'Página de categorias e arquivo cronológico',
      content: archivePhp,
    },
    {
      path: 'search.php',
      language: 'php',
      description: 'Página de resultados de pesquisa do portal',
      content: searchPhp,
    },
    {
      path: 'sidebar.php',
      language: 'php',
      description: 'Widgets esportivos: Próximo Jogo, Mais Lidas e Enquete',
      content: sidebarPhp,
    },
    {
      path: 'template-parts/post-card.php',
      language: 'php',
      description: 'Componente reutilizável de card editorial de notícia',
      content: postCardPhp,
    },
    {
      path: 'assets/css/gremio1903.css',
      language: 'css',
      description: 'Folha de estilos responsiva com variáveis do Painel Admin',
      content: themeCss,
    },
    {
      path: 'assets/js/gremio1903.js',
      language: 'js',
      description: 'Comportamentos interativos de navegação do tema',
      content: themeJs,
    },
    {
      path: 'README.txt',
      language: 'txt',
      description: 'Guia rápido de instalação e configuração no WordPress',
      content: readmeTxt,
    },
  ];
}

export async function downloadWordPressThemeZip(
  settings: ThemeSettings,
  nextMatch: NextMatch,
  poll: FanPoll
): Promise<void> {
  const zip = new JSZip();
  const files = generateWordPressThemeFiles(settings, nextMatch, poll);

  // Add theme files directly at the archive root with POSIX UNIX permissions
  // so WordPress Theme_Upgrader always locates style.css and index.php immediately.
  for (const file of files) {
    zip.file(file.path, file.content, {
      unixPermissions: '100644',
    });
  }

  // Generate screenshot.png so WordPress Themes gallery shows a preview card
  const screenshot = await createThemeScreenshotPng(
    settings.siteName,
    settings.tagline,
    settings.primaryColor
  );
  if (screenshot) {
    zip.file('screenshot.png', screenshot, {
      binary: true,
      unixPermissions: '100644',
    });
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    platform: 'UNIX',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'gremio-1903.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
