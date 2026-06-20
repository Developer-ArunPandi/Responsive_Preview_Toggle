export const styles = `
    .rpt-transition {
        transition: width 0.4s cubic-bezier(0.25, 0.8, 0.25, 1), 
                    height 0.4s cubic-bezier(0.25, 0.8, 0.25, 1),
                    transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
    }
    
    .rpt-fade-in {
        animation: rptFadeIn 0.3s ease-out forwards;
    }

    @keyframes rptFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
`;

export function injectStyles() {
    if (!document.getElementById('rpt-animation-styles')) {
        const style = document.createElement('style');
        style.id = 'rpt-animation-styles';
        style.textContent = styles;
        document.head.appendChild(style);
    }
}
