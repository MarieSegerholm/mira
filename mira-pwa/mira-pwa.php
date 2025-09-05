<?php
/**
 * Plugin Name: Mira PWA
 * Plugin URI: https://fokusnu.se
 * Description: PWA-stöd för Mira ADHD-plattform med manifest, service worker och premium-innehåll.
 * Version: 1.0.0
 * Author: FokusNu
 * Text Domain: mira-pwa
 */

if (!defined('ABSPATH')) {
    exit;
}

class MiraPWA {
    
    private $plugin_url;
    private $plugin_path;
    
    public function __construct() {
        $this->plugin_url = plugin_dir_url(__FILE__);
        $this->plugin_path = plugin_dir_path(__FILE__);
        
        add_action('init', array($this, 'init_rewrite_rules'));
        add_action('wp_head', array($this, 'add_pwa_meta_tags'));
        add_action('wp_enqueue_scripts', array($this, 'enqueue_scripts'));
        add_action('query_vars', array($this, 'add_query_vars'));
        add_action('template_redirect', array($this, 'handle_pwa_requests'));
        add_action('rest_api_init', array($this, 'register_rest_routes'));
        add_action('admin_menu', array($this, 'admin_menu'));
        add_shortcode('mira_premium', array($this, 'premium_shortcode'));
        
        register_activation_hook(__FILE__, array($this, 'activate'));
    }
    
    public function activate() {
        add_option('mira_webhook_secret', '');
        flush_rewrite_rules();
    }
    
    public function init_rewrite_rules() {
        add_rewrite_rule('^manifest\.webmanifest$', 'index.php?mira_pwa_file=manifest', 'top');
        add_rewrite_rule('^sw\.js$', 'index.php?mira_pwa_file=sw', 'top');
        add_rewrite_rule('^offline\.html$', 'index.php?mira_pwa_file=offline', 'top');
    }
    
    public function add_query_vars($vars) {
        $vars[] = 'mira_pwa_file';
        return $vars;
    }
    
    public function handle_pwa_requests() {
        $file = get_query_var('mira_pwa_file');
        
        if (!$file) {
            return;
        }
        
        switch ($file) {
            case 'manifest':
                header('Content-Type: application/manifest+json');
                readfile($this->plugin_path . 'manifest.webmanifest');
                exit;
                
            case 'sw':
                header('Content-Type: application/javascript');
                readfile($this->plugin_path . 'sw.js');
                exit;
                
            case 'offline':
                header('Content-Type: text/html');
                readfile($this->plugin_path . 'offline.html');
                exit;
        }
    }
    
    public function add_pwa_meta_tags() {
        if (wp_is_json_request() || is_admin()) {
            return;
        }
        
        echo "\n<!-- Mira PWA Meta Tags -->\n";
        echo '<link rel="manifest" href="/manifest.webmanifest">' . "\n";
        echo '<meta name="theme-color" content="#FF69B4">' . "\n";
        echo '<meta name="apple-mobile-web-app-capable" content="yes">' . "\n";
        echo '<meta name="apple-mobile-web-app-status-bar-style" content="default">' . "\n";
        echo '<meta name="apple-mobile-web-app-title" content="Mira">' . "\n";
        echo '<link rel="apple-touch-icon" href="/wp-content/plugins/mira-pwa/icons/icon-192.png">' . "\n";
        echo '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">' . "\n";
        echo "<!-- /Mira PWA Meta Tags -->\n\n";
    }
    
    public function enqueue_scripts() {
        if (is_admin()) {
            return;
        }
        
        wp_enqueue_style('mira-pwa-install-hint', $this->plugin_url . 'pwa-install-hint.css', array(), '1.0.0');
        wp_enqueue_script('mira-pwa-install-hint', $this->plugin_url . 'pwa-install-hint.js', array(), '1.0.0', true);
        wp_enqueue_script('mira-price-format', $this->plugin_url . 'price-format.js', array(), '1.0.0', true);
    }
    
    public function register_rest_routes() {
        // Community posts endpoint
        register_rest_route('mira/v1', '/community/posts', array(
            'methods' => 'GET',
            'callback' => array($this, 'get_community_posts'),
            'permission_callback' => '__return_true'
        ));
        
        // Subscription sync endpoint
        register_rest_route('mira/v1', '/subscription/sync', array(
            'methods' => 'POST',
            'callback' => array($this, 'sync_subscription'),
            'permission_callback' => '__return_true'
        ));
    }
    
    public function get_community_posts($request) {
        // Returnera mock data för community posts
        return array(
            'data' => array(),
            'categoryMap' => array()
        );
    }
    
    public function sync_subscription($request) {
        $secret_header = $request->get_header('X-Mira-Secret');
        $stored_secret = get_option('mira_webhook_secret');
        
        if (!$secret_header || $secret_header !== $stored_secret || empty($stored_secret)) {
            return new WP_Error('unauthorized', 'Invalid or missing secret', array('status' => 401));
        }
        
        $params = $request->get_json_params();
        $email = sanitize_email($params['email'] ?? '');
        $status = sanitize_text_field($params['status'] ?? '');
        $plan = sanitize_text_field($params['plan'] ?? '');
        $interval = sanitize_text_field($params['interval'] ?? '');
        
        if (!$email) {
            return new WP_Error('missing_email', 'Email is required', array('status' => 400));
        }
        
        $user = get_user_by('email', $email);
        
        if (!$user) {
            return new WP_Error('user_not_found', 'User not found', array('status' => 404));
        }
        
        update_user_meta($user->ID, 'mira_plan', $plan);
        update_user_meta($user->ID, 'mira_status', $status);
        update_user_meta($user->ID, 'mira_interval', $interval);
        
        return array(
            'success' => true,
            'user_id' => $user->ID,
            'updated' => array(
                'plan' => $plan,
                'status' => $status,
                'interval' => $interval
            )
        );
    }
    
    public function admin_menu() {
        add_options_page(
            'Mira PWA Settings',
            'Mira',
            'manage_options',
            'mira-pwa-settings',
            array($this, 'admin_page')
        );
    }
    
    public function admin_page() {
        if (isset($_POST['submit'])) {
            check_admin_referer('mira_pwa_settings');
            update_option('mira_webhook_secret', sanitize_text_field($_POST['webhook_secret']));
            echo '<div class="notice notice-success"><p>Inställningar sparade!</p></div>';
        }
        
        $webhook_secret = get_option('mira_webhook_secret', '');
        ?>
        <div class="wrap">
            <h1>Mira PWA Settings</h1>
            <form method="post" action="">
                <?php wp_nonce_field('mira_pwa_settings'); ?>
                <table class="form-table">
                    <tr>
                        <th scope="row">Webhook Secret</th>
                        <td>
                            <input type="text" name="webhook_secret" value="<?php echo esc_attr($webhook_secret); ?>" class="regular-text" />
                            <p class="description">Ange samma secret som MIRA_WEBHOOK_SHARED_SECRET i Replit.</p>
                        </td>
                    </tr>
                </table>
                <?php submit_button(); ?>
            </form>
            <h2>Test URLs</h2>
            <ul>
                <li><a href="/manifest.webmanifest" target="_blank">/manifest.webmanifest</a></li>
                <li><a href="/sw.js" target="_blank">/sw.js</a></li>
                <li><a href="/offline.html" target="_blank">/offline.html</a></li>
            </ul>
        </div>
        <?php
    }
    
    public function premium_shortcode($atts, $content = null) {
        if (!is_user_logged_in()) {
            return '<p><em>Du måste vara inloggad för att se detta innehåll.</em></p>';
        }
        
        $user_id = get_current_user_id();
        $status = get_user_meta($user_id, 'mira_status', true);
        
        if (!in_array($status, array('active', 'trialing'))) {
            return '<p><em>Detta innehåll kräver en aktiv Mira-prenumeration.</em></p>';
        }
        
        return do_shortcode($content);
    }
}

new MiraPWA();