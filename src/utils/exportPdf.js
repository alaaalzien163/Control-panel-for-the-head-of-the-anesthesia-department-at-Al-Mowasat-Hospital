const stripDarkClasses = (element) => {
    const classList = element.classList;
    if (classList) {
        const toRemove = Array.from(classList).filter((cls) => cls.includes('dark:'));
        if (toRemove.length) {
            classList.remove(...toRemove);
        }
    }
    element.querySelectorAll('*').forEach((child) => {
        const childClasses = child.classList;
        if (childClasses) {
            const toRemove = Array.from(childClasses).filter((cls) => cls.includes('dark:'));
            if (toRemove.length) {
                childClasses.remove(...toRemove);
            }
        }
    });
};

export const downloadElementAsPdf = async (element, filename = 'report.pdf', options = {}) => {
    if (!element) {
        throw new Error('No element provided for PDF export');
    }

    const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
        import('jspdf'),
        import('html2canvas-pro')
    ]);

    const clone = element.cloneNode(true);
    const sourceDir = element.getAttribute('dir') || document.documentElement.dir || 'rtl';
    clone.setAttribute('dir', sourceDir);
    stripDarkClasses(clone);

    const buttons = clone.querySelectorAll('button');
    buttons.forEach((btn) => btn.remove());

    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    clone.style.top = '0';
    clone.style.width = element.offsetWidth ? `${element.offsetWidth}px` : '900px';
    clone.style.background = '#ffffff';
    document.body.appendChild(clone);

    try {
        const canvas = await html2canvas(clone, {
            scale: options.scale || 2,
            backgroundColor: '#ffffff',
            useCORS: true,
            logging: false
        });

        const pageWidthMm = 210;
        const pageHeightMm = 297;
        const marginMm = 10;
        const contentWidthMm = pageWidthMm - marginMm * 2;
        const contentHeightMm = pageHeightMm - marginMm * 2;

        const imgWidthPx = canvas.width;
        const imgHeightPx = canvas.height;

        const maxHeightPx = (contentHeightMm / contentWidthMm) * imgWidthPx;

        const pdf = new jsPDF('p', 'mm', 'a4');

        let position = 0;
        let first = true;

        while (position < imgHeightPx) {
            const sliceHeightPx = Math.min(maxHeightPx, imgHeightPx - position);
            const sliceCanvas = document.createElement('canvas');
            sliceCanvas.width = imgWidthPx;
            sliceCanvas.height = sliceHeightPx;
            const ctx = sliceCanvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, imgWidthPx, sliceHeightPx);
            ctx.drawImage(canvas, 0, position, imgWidthPx, sliceHeightPx, 0, 0, imgWidthPx, sliceHeightPx);

            if (!first) {
                pdf.addPage();
            }
            const sliceHeightMm = (sliceHeightPx / imgWidthPx) * contentWidthMm;
            pdf.addImage(sliceCanvas.toDataURL('image/jpeg', 0.92), 'JPEG', marginMm, marginMm, contentWidthMm, sliceHeightMm);
            position += maxHeightPx;
            first = false;
        }

        pdf.save(filename);
    } finally {
        document.body.removeChild(clone);
    }
};
