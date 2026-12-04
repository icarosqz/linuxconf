(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};
    root.StartPage.features = root.StartPage.features || {};

    function resizeImageToDataUrl(file, maxDimension, quality) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Failed to read image file'));
            reader.onload = () => {
                const rawDataUrl = String(reader.result || '');
                const image = new Image();
                image.onerror = () => resolve(rawDataUrl);
                image.onload = () => {
                    const width = image.naturalWidth || image.width;
                    const height = image.naturalHeight || image.height;
                    if (!width || !height) {
                        resolve(rawDataUrl);
                        return;
                    }

                    const scale = Math.min(1, maxDimension / Math.max(width, height));
                    const targetWidth = Math.max(1, Math.round(width * scale));
                    const targetHeight = Math.max(1, Math.round(height * scale));

                    const canvas = document.createElement('canvas');
                    canvas.width = targetWidth;
                    canvas.height = targetHeight;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        resolve(rawDataUrl);
                        return;
                    }

                    ctx.drawImage(image, 0, 0, targetWidth, targetHeight);
                    try {
                        resolve(canvas.toDataURL('image/jpeg', quality));
                    } catch {
                        resolve(rawDataUrl);
                    }
                };
                image.src = rawDataUrl;
            };
            reader.readAsDataURL(file);
        });
    }

    function initPhotoFrame(deps) {
        const { config, strings, storage, dom } = deps;
        const storageKey = config.storageKeys.photo;
        const photoConfig = config.photoFrame;
        const text = strings.photoFrame;

        const container = dom.byId('photoFrameContainer');
        const fileInput = dom.byId('photoFileInput');
        const emptyStateBtn = dom.byId('photoEmptyBtn');
        const previewWrapper = dom.byId('photoPreviewWrapper');
        const previewImg = dom.byId('photoPreviewImg');
        const changeBtn = dom.byId('photoChangeBtn');
        const removeBtn = dom.byId('photoRemoveBtn');

        previewImg.alt = text.imageAlt;

        function renderPhoto(dataUrl) {
            const hasPhoto = Boolean(dataUrl);
            emptyStateBtn.classList.toggle('hidden', hasPhoto);
            previewWrapper.classList.toggle('hidden', !hasPhoto);
            if (hasPhoto) {
                previewImg.src = dataUrl;
            } else {
                previewImg.removeAttribute('src');
            }
        }

        async function handleImageFile(file) {
            if (!file || !String(file.type || '').startsWith('image/')) {
                return;
            }
            try {
                const dataUrl = await resizeImageToDataUrl(
                    file,
                    photoConfig.maxDimensionPx,
                    photoConfig.quality
                );
                if (storage.setText(storageKey, dataUrl)) {
                    renderPhoto(dataUrl);
                }
            } catch {}
        }

        function triggerPicker() {
            fileInput.value = '';
            fileInput.click();
        }

        emptyStateBtn.addEventListener('click', triggerPicker);
        changeBtn.addEventListener('click', triggerPicker);

        removeBtn.addEventListener('click', () => {
            storage.remove(storageKey);
            renderPhoto('');
        });

        fileInput.addEventListener('change', () => {
            const selected = fileInput.files && fileInput.files[0];
            if (selected) {
                handleImageFile(selected);
            }
        });

        container.addEventListener('dragover', (event) => {
            event.preventDefault();
            container.classList.add('ring-2', 'ring-blueberry-400/70');
        });

        container.addEventListener('dragleave', () => {
            container.classList.remove('ring-2', 'ring-blueberry-400/70');
        });

        container.addEventListener('drop', (event) => {
            event.preventDefault();
            container.classList.remove('ring-2', 'ring-blueberry-400/70');
            const dropped = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
            if (dropped) {
                handleImageFile(dropped);
            }
        });

        renderPhoto(storage.getText(storageKey, ''));
    }

    root.StartPage.features.initPhotoFrame = initPhotoFrame;
})(window);
