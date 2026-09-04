// Utilitário para processamento, redimensionamento e compressão inteligente de imagens
// Garante que uploads de fotos pesadas do telemóvel sejam compactados com alta fidelidade visual

export interface ProcessedImageResult {
  dataUrl: string;
  sizeKb: number;
  width: number;
  height: number;
  format: string;
}

/**
 * Compacta e redimensiona uma imagem para logotipo mantendo nitidez em telas retina,
 * preservando transparência e evitando limites de cota do navegador.
 */
export async function optimizeLogoImage(
  file: File,
  maxDimension = 512,
  quality = 0.88
): Promise<ProcessedImageResult> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      return reject(new Error('O ficheiro selecionado não é uma imagem válida.'));
    }

    // Se for SVG, preservamos a natureza vetorial
    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        const sizeKb = Math.round((dataUrl.length * 3) / 4 / 1024);
        resolve({
          dataUrl,
          sizeKb,
          width: 512,
          height: 512,
          format: 'image/svg+xml',
        });
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width <= 0 || height <= 0) {
          width = 300;
          height = 300;
        }

        // Calcula proporções máximas
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Falha ao inicializar o processador de imagem.'));
        }

        // Limpa com transparência preservada
        ctx.clearRect(0, 0, width, height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Se o arquivo original era PNG ou GIF, tenta preservar transparência como PNG ou WebP
        const isTransparent = file.type === 'image/png' || file.type === 'image/gif' || file.type === 'image/webp';
        const targetMime = isTransparent ? 'image/png' : 'image/jpeg';

        let dataUrl: string;
        try {
          dataUrl = canvas.toDataURL(targetMime, quality);
        } catch {
          dataUrl = canvas.toDataURL('image/png');
        }

        // Calcula o tamanho estimado em KB
        const sizeKb = Math.round((dataUrl.length * 3) / 4 / 1024);

        resolve({
          dataUrl,
          sizeKb,
          width,
          height,
          format: targetMime,
        });
      };

      img.onerror = () => reject(new Error('Não foi possível descodificar a imagem selecionada.'));
      img.src = event.target?.result as string;
    };

    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}
