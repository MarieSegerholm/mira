<?php
/**
 * Plugin Name: Mira ADHD Coaching Widget Pro
 * Plugin URI: https://fokusnu.se/mira
 * Description: Professionell ADHD-coaching widget för WordPress-sajter. Integrera Miras AI-coach med prenumerationshantering.
 * Version: 2.0.0
 * Author: FokusNu AB
 * License: Commercial
 * Text Domain: mira-widget
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

class MiraWidgetPro {
    
    private $plugin_url;
    private $version = '2.0.0';
    
    public function __construct() {
        $this->plugin_url = plugin_dir_url(__FILE__);
        
        add_action('init', array($this, 'init'));
        add_action('wp_enqueue_scripts', array($this, 'enqueue_scripts'));
        add_action('admin_menu', array($this, 'add_admin_menu'));
        add_action('wp_ajax_mira_subscription_webhook', array($this, 'handle_subscription_webhook'));
        add_action('wp_ajax_nopriv_mira_subscription_webhook', array($this, 'handle_subscription_webhook'));
        
        // Shortcodes
        add_shortcode('mira_widget', array($this, 'render_widget_shortcode'));
        add_shortcode('mira_subscribe_button', array($this, 'render_subscribe_button'));
        add_shortcode('mira_pricing', array($this, 'render_pricing_table'));
        
        // Widget support
        add_action('widgets_init', array($this, 'register_widget'));
    }
    
    public function init() {
        // Load translations
        load_plugin_textdomain('mira-widget', false, dirname(plugin_basename(__FILE__)) . '/languages/');
        
        // Create database tables if needed
        $this->create_tables();
    }
    
    public function enqueue_scripts() {
        // Main Mira widget script
        wp_enqueue_script(
            'mira-widget-pro', 
            $this->plugin_url . 'assets/mira-embed-pro.js', 
            array(), 
            $this->version, 
            true
        );
        
        // Stripe integration
        wp_enqueue_script('stripe-js', 'https://js.stripe.com/v3/', array(), null, true);
        
        // Widget styles
        wp_enqueue_style(
            'mira-widget-pro-styles', 
            $this->plugin_url . 'assets/mira-widget-pro.css', 
            array(), 
            $this->version
        );
        
        // Pass configuration to JavaScript
        wp_localize_script('mira-widget-pro', 'miraConfig', array(
            'apiUrl' => get_option('mira_api_url', 'https://your-mira-deployment.replit.app'),
            'stripePublicKey' => get_option('mira_stripe_public_key', ''),
            'embedMode' => get_option('mira_embed_mode', 'overlay'),
            'primaryColor' => get_option('mira_primary_color', '#ec4899'),
            'buttonText' => get_option('mira_button_text', 'Chatta med Mira'),
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('mira_nonce')
        ));
    }
    
    public function add_admin_menu() {
        add_options_page(
            'Mira Widget Inställningar',
            'Mira Widget Pro',
            'manage_options',
            'mira-widget-pro',
            array($this, 'admin_page')
        );
    }
    
    public function admin_page() {
        if (isset($_POST['submit'])) {
            $this->save_settings();
        }
        
        $api_url = get_option('mira_api_url', '');
        $stripe_pk = get_option('mira_stripe_public_key', '');
        $embed_mode = get_option('mira_embed_mode', 'overlay');
        $primary_color = get_option('mira_primary_color', '#ec4899');
        $button_text = get_option('mira_button_text', 'Chatta med Mira');
        ?>
        <div class="wrap">
            <h1>🧠 Mira ADHD Coaching Widget Pro</h1>
            
            <div class="notice notice-info">
                <p><strong>Version 2.0.0</strong> - Nu med prenumerationshantering och Stripe-integration!</p>
            </div>
            
            <form method="post" action="">
                <?php wp_nonce_field('mira_settings', 'mira_nonce'); ?>
                
                <table class="form-table">
                    <tr>
                        <th scope="row">
                            <label for="mira_api_url">Mira API URL</label>
                        </th>
                        <td>
                            <input type="url" id="mira_api_url" name="mira_api_url" 
                                   value="<?php echo esc_attr($api_url); ?>" class="regular-text" />
                            <p class="description">
                                Din Mira Replit deployment URL (t.ex. https://your-app.replit.app)
                            </p>
                        </td>
                    </tr>
                    
                    <tr>
                        <th scope="row">
                            <label for="mira_stripe_public_key">Stripe Public Key</label>
                        </th>
                        <td>
                            <input type="text" id="mira_stripe_public_key" name="mira_stripe_public_key" 
                                   value="<?php echo esc_attr($stripe_pk); ?>" class="regular-text" />
                            <p class="description">
                                Din Stripe publishable key (pk_...) för prenumerationsbetalningar
                            </p>
                        </td>
                    </tr>
                    
                    <tr>
                        <th scope="row">
                            <label for="mira_embed_mode">Visa-läge</label>
                        </th>
                        <td>
                            <select id="mira_embed_mode" name="mira_embed_mode">
                                <option value="overlay" <?php selected($embed_mode, 'overlay'); ?>>Overlay (popup)</option>
                                <option value="inline" <?php selected($embed_mode, 'inline'); ?>>Inline (inbäddad)</option>
                                <option value="sidebar" <?php selected($embed_mode, 'sidebar'); ?>>Sidebar (fixed)</option>
                            </select>
                        </td>
                    </tr>
                    
                    <tr>
                        <th scope="row">
                            <label for="mira_primary_color">Primärfärg</label>
                        </th>
                        <td>
                            <input type="color" id="mira_primary_color" name="mira_primary_color" 
                                   value="<?php echo esc_attr($primary_color); ?>" />
                            <p class="description">Färg på knappar och widget-ram</p>
                        </td>
                    </tr>
                    
                    <tr>
                        <th scope="row">
                            <label for="mira_button_text">Knapptext</label>
                        </th>
                        <td>
                            <input type="text" id="mira_button_text" name="mira_button_text" 
                                   value="<?php echo esc_attr($button_text); ?>" class="regular-text" />
                        </td>
                    </tr>
                </table>
                
                <?php submit_button('Spara inställningar'); ?>
            </form>
            
            <div class="card">
                <h2>📋 Användarguide</h2>
                <h3>Shortcodes:</h3>
                <ul>
                    <li><code>[mira_widget]</code> - Visar chat-widget</li>
                    <li><code>[mira_subscribe_button plan="premium"]</code> - Prenumerationsknapp</li>
                    <li><code>[mira_pricing]</code> - Komplett pristabell</li>
                </ul>
                
                <h3>Widget-alternativ:</h3>
                <ul>
                    <li><strong>Overlay:</strong> Popup som öppnas över innehållet</li>
                    <li><strong>Inline:</strong> Bäddas in direkt i innehållet</li>
                    <li><strong>Sidebar:</strong> Fast position i sidans hörn</li>
                </ul>
                
                <h3>Prenumerationsplaner:</h3>
                <ul>
                    <li><strong>Basic (99 kr/mån):</strong> Obegränsade chatsamtal + grundverktyg</li>
                    <li><strong>Premium (199 kr/mån):</strong> Avancerade verktyg + personlig coach</li>
                    <li><strong>Pro (399 kr/mån):</strong> Alla funktioner + röststyrning + integrations</li>
                </ul>
            </div>
        </div>
        <?php
    }
    
    private function save_settings() {
        if (!wp_verify_nonce($_POST['mira_nonce'], 'mira_settings')) {
            return;
        }
        
        update_option('mira_api_url', sanitize_url($_POST['mira_api_url']));
        update_option('mira_stripe_public_key', sanitize_text_field($_POST['mira_stripe_public_key']));
        update_option('mira_embed_mode', sanitize_text_field($_POST['mira_embed_mode']));
        update_option('mira_primary_color', sanitize_hex_color($_POST['mira_primary_color']));
        update_option('mira_button_text', sanitize_text_field($_POST['mira_button_text']));
        
        echo '<div class="notice notice-success"><p>Inställningar sparade!</p></div>';
    }
    
    // Shortcode: Basic widget
    public function render_widget_shortcode($atts) {
        $atts = shortcode_atts(array(
            'mode' => get_option('mira_embed_mode', 'overlay'),
            'button_text' => get_option('mira_button_text', 'Chatta med Mira'),
            'color' => get_option('mira_primary_color', '#ec4899')
        ), $atts);
        
        $widget_id = 'mira-widget-' . uniqid();
        
        ob_start();
        ?>
        <div id="<?php echo esc_attr($widget_id); ?>" class="mira-widget-container" 
             data-mode="<?php echo esc_attr($atts['mode']); ?>"
             data-color="<?php echo esc_attr($atts['color']); ?>">
            <button class="mira-chat-button" 
                    style="background-color: <?php echo esc_attr($atts['color']); ?>;">
                🧠 <?php echo esc_html($atts['button_text']); ?>
            </button>
        </div>
        
        <script>
        document.addEventListener('DOMContentLoaded', function() {
            if (typeof MiraWidget !== 'undefined') {
                new MiraWidget('<?php echo esc_js($widget_id); ?>', {
                    apiUrl: '<?php echo esc_js(get_option('mira_api_url')); ?>',
                    mode: '<?php echo esc_js($atts['mode']); ?>',
                    primaryColor: '<?php echo esc_js($atts['color']); ?>'
                });
            }
        });
        </script>
        <?php
        return ob_get_clean();
    }
    
    // Shortcode: Subscription button
    public function render_subscribe_button($atts) {
        $atts = shortcode_atts(array(
            'plan' => 'premium',
            'text' => 'Prenumerera nu',
            'color' => get_option('mira_primary_color', '#ec4899')
        ), $atts);
        
        $plans = array(
            'basic' => array('name' => 'Basic', 'price' => '99 kr/mån'),
            'premium' => array('name' => 'Premium', 'price' => '199 kr/mån'),  
            'pro' => array('name' => 'Pro', 'price' => '399 kr/mån')
        );
        
        $plan_info = $plans[$atts['plan']] ?? $plans['premium'];
        $api_url = get_option('mira_api_url');
        
        ob_start();
        ?>
        <div class="mira-subscribe-button-container">
            <button class="mira-subscribe-button" 
                    style="background-color: <?php echo esc_attr($atts['color']); ?>;"
                    onclick="window.open('<?php echo esc_js($api_url); ?>/subscribe?plan=<?php echo esc_js($atts['plan']); ?>', '_blank')">
                <span class="plan-name"><?php echo esc_html($plan_info['name']); ?></span>
                <span class="plan-price"><?php echo esc_html($plan_info['price']); ?></span>
                <span class="button-text"><?php echo esc_html($atts['text']); ?></span>
            </button>
        </div>
        <?php
        return ob_get_clean();
    }
    
    // Shortcode: Full pricing table
    public function render_pricing_table($atts) {
        $api_url = get_option('mira_api_url');
        
        ob_start();
        ?>
        <div class="mira-pricing-table">
            <div class="pricing-header">
                <h2>🧠 Välj din Mira-prenumeration</h2>
                <p>Professionellt ADHD-stöd anpassat för svenska kvinnor</p>
            </div>
            
            <div class="pricing-plans">
                <div class="plan basic">
                    <h3>Basic</h3>
                    <div class="price">99 kr<span>/mån</span></div>
                    <ul>
                        <li>✅ Obegränsade chatsamtal</li>
                        <li>✅ Grundläggande verktyg</li>
                        <li>✅ Cykelspårning</li>
                        <li>✅ Email-support</li>
                    </ul>
                    <button onclick="window.open('<?php echo esc_js($api_url); ?>/subscribe?plan=basic', '_blank')">
                        Välj Basic
                    </button>
                </div>
                
                <div class="plan premium popular">
                    <div class="popular-badge">Populärast</div>
                    <h3>Premium</h3>
                    <div class="price">199 kr<span>/mån</span></div>
                    <ul>
                        <li>✅ Allt i Basic</li>
                        <li>✅ Avancerade verktyg</li>
                        <li>✅ Personlig ADHD-coach</li>
                        <li>✅ Krisfunktioner</li>
                        <li>✅ Prioriterad support</li>
                    </ul>
                    <button onclick="window.open('<?php echo esc_js($api_url); ?>/subscribe?plan=premium', '_blank')">
                        Välj Premium
                    </button>
                </div>
                
                <div class="plan pro">
                    <h3>Pro</h3>
                    <div class="price">399 kr<span>/mån</span></div>
                    <ul>
                        <li>✅ Allt i Premium</li>
                        <li>✅ Röststyrning & TTS</li>
                        <li>✅ Kalenderintegration</li>
                        <li>✅ Avancerad analys</li>
                        <li>✅ White-label widget</li>
                        <li>✅ Telefonsupport</li>
                    </ul>
                    <button onclick="window.open('<?php echo esc_js($api_url); ?>/subscribe?plan=pro', '_blank')">
                        Välj Pro
                    </button>
                </div>
            </div>
        </div>
        
        <style>
        .mira-pricing-table {
            max-width: 1200px;
            margin: 2rem auto;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .pricing-header {
            text-align: center;
            margin-bottom: 3rem;
        }
        .pricing-header h2 {
            font-size: 2.5rem;
            background: linear-gradient(135deg, #ec4899, #8b5cf6);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            margin-bottom: 1rem;
        }
        .pricing-plans {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
        }
        .plan {
            background: white;
            border-radius: 1rem;
            padding: 2rem;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            position: relative;
            transition: transform 0.2s;
        }
        .plan:hover {
            transform: translateY(-4px);
        }
        .plan.popular {
            border: 2px solid #ec4899;
        }
        .popular-badge {
            position: absolute;
            top: -12px;
            left: 50%;
            transform: translateX(-50%);
            background: #ec4899;
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 1rem;
            font-size: 0.8rem;
            font-weight: bold;
        }
        .plan h3 {
            font-size: 1.5rem;
            margin-bottom: 1rem;
            color: #1f2937;
        }
        .price {
            font-size: 2rem;
            font-weight: bold;
            color: #ec4899;
            margin-bottom: 1.5rem;
        }
        .price span {
            font-size: 1rem;
            color: #6b7280;
        }
        .plan ul {
            list-style: none;
            padding: 0;
            margin-bottom: 2rem;
        }
        .plan li {
            padding: 0.5rem 0;
            color: #374151;
        }
        .plan button {
            width: 100%;
            background: linear-gradient(135deg, #ec4899, #8b5cf6);
            color: white;
            border: none;
            padding: 1rem;
            border-radius: 0.5rem;
            font-size: 1.1rem;
            font-weight: bold;
            cursor: pointer;
            transition: opacity 0.2s;
        }
        .plan button:hover {
            opacity: 0.9;
        }
        </style>
        <?php
        return ob_get_clean();
    }
    
    // Create database tables for subscription tracking
    private function create_tables() {
        global $wpdb;
        
        $table_name = $wpdb->prefix . 'mira_subscriptions';
        
        $charset_collate = $wpdb->get_charset_collate();
        
        $sql = "CREATE TABLE $table_name (
            id mediumint(9) NOT NULL AUTO_INCREMENT,
            user_id bigint(20) NOT NULL,
            stripe_customer_id varchar(255) NOT NULL,
            stripe_subscription_id varchar(255) NOT NULL,
            plan_name varchar(50) NOT NULL,
            status varchar(50) NOT NULL,
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            UNIQUE KEY user_id (user_id)
        ) $charset_collate;";
        
        require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
        dbDelta($sql);
    }
    
    // Handle Stripe webhooks
    public function handle_subscription_webhook() {
        // This would handle subscription status updates from Stripe
        wp_die('Webhook received', 'Mira Webhook', array('response' => 200));
    }
    
    // Register WordPress widget
    public function register_widget() {
        register_widget('Mira_Chat_Widget');
    }
}

// WordPress Widget Class
class Mira_Chat_Widget extends WP_Widget {
    
    public function __construct() {
        parent::__construct(
            'mira_chat_widget',
            '🧠 Mira ADHD Chat',
            array('description' => 'Lägg till Mira ADHD-coaching chat på din sidebar')
        );
    }
    
    public function widget($args, $instance) {
        echo $args['before_widget'];
        
        if (!empty($instance['title'])) {
            echo $args['before_title'] . apply_filters('widget_title', $instance['title']) . $args['after_title'];
        }
        
        $plugin = new MiraWidgetPro();
        echo $plugin->render_widget_shortcode(array(
            'mode' => $instance['mode'] ?? 'overlay',
            'button_text' => $instance['button_text'] ?? 'Chatta med Mira'
        ));
        
        echo $args['after_widget'];
    }
    
    public function form($instance) {
        $title = !empty($instance['title']) ? $instance['title'] : 'ADHD-stöd med Mira';
        $mode = !empty($instance['mode']) ? $instance['mode'] : 'overlay';
        $button_text = !empty($instance['button_text']) ? $instance['button_text'] : 'Chatta med Mira';
        ?>
        <p>
            <label for="<?php echo $this->get_field_id('title'); ?>">Titel:</label>
            <input class="widefat" id="<?php echo $this->get_field_id('title'); ?>" 
                   name="<?php echo $this->get_field_name('title'); ?>" type="text" 
                   value="<?php echo esc_attr($title); ?>">
        </p>
        <p>
            <label for="<?php echo $this->get_field_id('mode'); ?>">Läge:</label>
            <select class="widefat" id="<?php echo $this->get_field_id('mode'); ?>" 
                    name="<?php echo $this->get_field_name('mode'); ?>">
                <option value="overlay" <?php selected($mode, 'overlay'); ?>>Overlay</option>
                <option value="inline" <?php selected($mode, 'inline'); ?>>Inline</option>
            </select>
        </p>
        <p>
            <label for="<?php echo $this->get_field_id('button_text'); ?>">Knapptext:</label>
            <input class="widefat" id="<?php echo $this->get_field_id('button_text'); ?>" 
                   name="<?php echo $this->get_field_name('button_text'); ?>" type="text" 
                   value="<?php echo esc_attr($button_text); ?>">
        </p>
        <?php
    }
    
    public function update($new_instance, $old_instance) {
        $instance = array();
        $instance['title'] = (!empty($new_instance['title'])) ? sanitize_text_field($new_instance['title']) : '';
        $instance['mode'] = (!empty($new_instance['mode'])) ? sanitize_text_field($new_instance['mode']) : 'overlay';
        $instance['button_text'] = (!empty($new_instance['button_text'])) ? sanitize_text_field($new_instance['button_text']) : 'Chatta med Mira';
        
        return $instance;
    }
}

// Initialize the plugin
new MiraWidgetPro();

?>