document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('[data-configurator-form]');

    if (!form) {
        return;
    }

    const previewRoot = document.querySelector('[data-configurator-root]');
    const wrap = previewRoot?.querySelector('[data-configurator-garment]');
    const photo = previewRoot?.querySelector('[data-configurator-photo]');
    const graphic = previewRoot?.querySelector('[data-configurator-graphic]');
    const text = previewRoot?.querySelector('[data-configurator-text]');
    const colorLabel = previewRoot?.querySelector('[data-configurator-color-label]');
    const graphicLabel = previewRoot?.querySelector('[data-configurator-graphic-label]');
    const placementLabel = previewRoot?.querySelector('[data-configurator-placement-label]');

    if (!previewRoot || !wrap || !graphic || !text) {
        return;
    }

    // Choose dark or light overlay ink depending on garment brightness so the
    // text/graphic stays legible (e.g. dark text on a bone garment).
    const getContrastInk = (hex) => {
        const normalized = (hex || '').replace('#', '');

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
            // Swap the garment photo to the selected colour variant.
            const image = selectedColor.dataset.image;
            if (image && photo instanceof HTMLImageElement && photo.getAttribute('src') !== image) {
                photo.src = image;
            }
            // Keep the overlay ink readable against the chosen colour.
            wrap.style.setProperty('--config-ink', getContrastInk(selectedColor.dataset.swatch));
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
