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

/**
 * Compacta e prepara imagens de banners publicitários (flyers, cartazes e artes de promoção)
 */
export async function optimizeBannerImage(
  file: File,
  maxWidth = 1280,
  maxHeight = 720,
  quality = 0.85
): Promise<ProcessedImageResult> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      return reject(new Error('O ficheiro selecionado não é uma imagem válida para banner.'));
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width <= 0 || height <= 0) {
          width = 1200;
          height = 600;
        }

        // Redimensiona proporcionalmente mantendo limites
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Falha ao processar o banner publicitário.'));
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        const targetMime = 'image/jpeg';
        let dataUrl: string;
        try {
          dataUrl = canvas.toDataURL(targetMime, quality);
        } catch {
          dataUrl = canvas.toDataURL('image/png');
        }

        const sizeKb = Math.round((dataUrl.length * 3) / 4 / 1024);

        resolve({
          dataUrl,
          sizeKb,
          width,
          height,
          format: targetMime,
        });
      };

      img.onerror = () => reject(new Error('Não foi possível ler o ficheiro do banner.'));
      img.src = event.target?.result as string;
    };

    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

/**
 * Compacta e prepara imagens de capa / miniatura (thumbnail) para vídeos demonstrativos
 */
export async function optimizeThumbnailImage(
  file: File,
  maxDimension = 800,
  quality = 0.82
): Promise<ProcessedImageResult> {
  return optimizeLogoImage(file, maxDimension, quality);
}

export interface ProcessedVideoResult {
  dataUrl: string;
  sizeMb: number;
  fileName: string;
  fileType: string;
}

/**
 * Processa o upload de ficheiro de vídeo directo do dispositivo (MP4, WebM, MOV)
 */
export async function processVideoFile(
  file: File,
  maxSizeMb = 1.8
): Promise<ProcessedVideoResult> {
  return new Promise((resolve, reject) => {
    const isVideo =
      file.type.startsWith('video/') ||
      /\.(mp4|webm|mov|m4v|ogg)$/i.test(file.name);

    if (!isVideo) {
      return reject(
        new Error('Por favor selecione um ficheiro de vídeo válido (.mp4, .webm, .mov).')
      );
    }

    const sizeMb = Number((file.size / (1024 * 1024)).toFixed(2));
    if (sizeMb > maxSizeMb) {
      return reject(
        new Error(
          `O vídeo tem ${sizeMb}MB. Para gravação permanente e rápida no domínio, envie vídeos até ${maxSizeMb}MB ou publique no YouTube, TikTok, Instagram, Facebook ou Google Drive e cole o link aqui.`
        )
      );
    }

    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        dataUrl: reader.result as string,
        sizeMb,
        fileName: file.name,
        fileType: file.type || 'video/mp4',
      });
    };
    reader.onerror = () => reject(new Error('Falha ao carregar o ficheiro de vídeo do dispositivo.'));
    reader.readAsDataURL(file);
  });
}

