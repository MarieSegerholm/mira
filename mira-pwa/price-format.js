// BEGIN MIRA BLOCK
window.formatKrMax2 = function(ore){
  const kronor = Math.round(Number(ore)) / 100;
  return new Intl.NumberFormat('sv-SE', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(kronor) + ' kr';
};
// END MIRA BLOCK

// Auto-format elements with data-ore attribute when page loads
document.addEventListener('DOMContentLoaded', function() {
    const priceElements = document.querySelectorAll('[data-ore]');
    priceElements.forEach(function(element) {
        const oreValue = parseInt(element.dataset.ore) || 0;
        element.textContent = window.formatKrMax2(oreValue);
    });
});

// Divi Builder compatibility
if (typeof jQuery !== 'undefined') {
    jQuery(document).ready(function($) {
        // Re-run formatting after Divi animations
        setTimeout(function() {
            $('[data-ore]').each(function() {
                const oreValue = parseInt($(this).data('ore')) || 0;
                $(this).text(window.formatKrMax2(oreValue));
            });
        }, 1000);
    });
}