<?php
/**
 * Plugin Name: Mira ADHD Coach Widget
 * Description: Lägg till Mira ADHD-coaching widget till din WordPress-sida
 * Version: 1.0.0
 * Author: FokusNu
 */

// Förhindra direkt åtkomst
if (!defined('ABSPATH')) {
    exit;
}

class MiraWidget {
    
    public function __construct() {
        add_action('wp_enqueue_scripts', array($this, 'enqueue_scripts'));
        add_action('wp_footer', array($this, 'add_widget_code'));
        add_action('admin_menu', array($this, 'add_admin_menu'));
        add_action('admin_init', array($this, 'settings_init'));
    }
    
    public function enqueue_scripts() {
        wp_enqueue_style('mira-widget', 'https://13697fdf-8c68-41ce-98db-30b76cc7142a-00-10cd8k6fzl7a2.picard.replit.dev/embed.css');
        wp_enqueue_script('mira-widget', 'https://13697fdf-8c68-41ce-98db-30b76cc7142a-00-10cd8k6fzl7a2.picard.replit.dev/embed.js', array(), '1.0.0', true);
    }
    
    public function add_widget_code() {
        $enabled = get_option('mira_widget_enabled', true);
        $theme = get_option('mira_widget_theme', 'calm');
        $greeting = get_option('mira_widget_greeting', 'Hej! Hur mår du idag?');
        
        if ($enabled) {
            echo '<script>
                window.miraConfig = {
                    theme: "' . esc_js($theme) . '",
                    greeting: "' . esc_js($greeting) . '",
                    mic: "on",
                    tts: "on"
                };
            </script>';
        }
    }
    
    public function add_admin_menu() {
        add_options_page(
            'Mira Widget Inställningar',
            'Mira Widget',
            'manage_options',
            'mira-widget',
            array($this, 'settings_page')
        );
    }
    
    public function settings_init() {
        register_setting('mira_widget', 'mira_widget_enabled');
        register_setting('mira_widget', 'mira_widget_theme');
        register_setting('mira_widget', 'mira_widget_greeting');
    }
    
    public function settings_page() {
        ?>
        <div class="wrap">
            <h1>Mira ADHD Coach Widget</h1>
            <form method="post" action="options.php">
                <?php
                settings_fields('mira_widget');
                do_settings_sections('mira_widget');
                ?>
                <table class="form-table">
                    <tr>
                        <th scope="row">Aktivera Widget</th>
                        <td>
                            <input type="checkbox" name="mira_widget_enabled" value="1" <?php checked(1, get_option('mira_widget_enabled', 1)); ?> />
                            <label>Visa Mira widget på alla sidor</label>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row">Tema</th>
                        <td>
                            <select name="mira_widget_theme">
                                <option value="calm" <?php selected(get_option('mira_widget_theme', 'calm'), 'calm'); ?>>Lugn</option>
                                <option value="energetic" <?php selected(get_option('mira_widget_theme', 'calm'), 'energetic'); ?>>Energisk</option>
                            </select>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row">Hälsning</th>
                        <td>
                            <input type="text" name="mira_widget_greeting" value="<?php echo esc_attr(get_option('mira_widget_greeting', 'Hej! Hur mår du idag?')); ?>" class="regular-text" />
                        </td>
                    </tr>
                </table>
                <?php submit_button(); ?>
            </form>
        </div>
        <?php
    }
}

// Initiera plugin
new MiraWidget();

// Shortcode för att bädda in Mira var som helst
add_shortcode('mira_chat', function($atts) {
    $atts = shortcode_atts(array(
        'width' => '400',
        'height' => '600',
        'theme' => 'calm'
    ), $atts);
    
    return '<iframe src="https://13697fdf-8c68-41ce-98db-30b76cc7142a-00-10cd8k6fzl7a2.picard.replit.dev/widget?theme=' . esc_attr($atts['theme']) . '" 
            width="' . esc_attr($atts['width']) . '" 
            height="' . esc_attr($atts['height']) . '" 
            frameborder="0"
            allow="microphone; clipboard-read; clipboard-write">
            </iframe>';
});
?>