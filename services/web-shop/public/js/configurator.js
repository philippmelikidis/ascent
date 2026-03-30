document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('[data-configurator-form]');

    if (!form) {
        return;
    }

    const previewRoot = document.querySelector('[data-configurator-root]');
    const garment = previewRoot?.querySelector('[data-configurator-garment]');
    const graphic = previewRoot?.querySelector('[data-configurator-graphic]');
    const text = previewRoot?.querySelector('[data-configurator-text]');
    const colorLabel = previewRoot?.querySelector('[data-configurator-color-label]');
    const graphicLabel = previewRoot?.querySelector('[data-configurator-graphic-label]');
    const placementLabel = previewRoot?.querySelector('[data-configurator-placement-label]');

    if (!previewRoot || !garment || !graphic || !text) {
        return;
    }

    const getContrastInk = (hex) => {
        const normalized = hex.replace('#', '');

        if (normalized.length !== 6) {
            return '#ffffff';
        }

        const red = parseInt(normalized.slice(0, 2), 16);
        const green = parseInt(normalized.slice(2, 4), 16);
        const blue = parseInt(normalized.slice(4, 6), 16);
        const brightness = (red * 299 + green * 587 + blue * 114) / 1000;

        return brightness > 160 ? '#1f2022' : '#ffffff';
    };

    const updatePreview = () => {
        const selectedColor = form.querySelector('input[name="color"]:checked');
        const selectedGraphic = form.querySelector('input[name="graphic"]:checked');
        const selectedPlacement = form.querySelector('input[name="textPlacement"]:checked');

        if (selectedColor instanceof HTMLInputElement) {
            const swatch = selectedColor.dataset.swatch || '#1e1e1e';
            garment.style.setProperty('--config-color', swatch);
            garment.style.setProperty('--config-ink', getContrastInk(swatch));
            if (colorLabel) {
                colorLabel.textContent = selectedColor.dataset.label || selectedColor.value;
            }
        }

        if (selectedGraphic instanceof HTMLInputElement) {
            graphic.className = `configurator-graphic graphic-${selectedGraphic.value}`;
            if (graphicLabel) {
                graphicLabel.textContent = selectedGraphic.dataset.label || selectedGraphic.value;
            }
        }

        if (selectedPlacement instanceof HTMLInputElement) {
            text.className = `configurator-text placement-${selectedPlacement.value}`;
            if (placementLabel) {
                placementLabel.textContent = selectedPlacement.dataset.label || selectedPlacement.value;
            }
        }
    };

    form.addEventListener('change', updatePreview);
    updatePreview();
});
