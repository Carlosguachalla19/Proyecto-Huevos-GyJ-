import React from 'react';
import { useApp } from '../context/AppContext';
import { triggerPdfBlobDownload } from '../services/api';
import {
  X,
  FileDown,
  FileText,
  ExternalLink,
  Loader2,
  AlertCircle,
} from 'lucide-react';

export const PdfPreviewModal: React.FC = () => {
  const { pdfPreview, closePdfPreview, setNotification } = useApp();

  if (!pdfPreview) return null;

  const handleDownload = () => {
    if (!pdfPreview.blobUrl) return;
    triggerPdfBlobDownload(pdfPreview.blobUrl, pdfPreview.filename);
    setNotification(`✓ Descargando ${pdfPreview.filename}`);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-xs"
      onClick={closePdfPreview}
    >
      <div
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[94vh] flex flex-col overflow-hidden shadow-2xl border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="p-3.5 sm:p-4 border-b border-stone-200 bg-stone-50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-stone-900 text-sm truncate">
                {pdfPreview.title}
              </h3>
              <p className="text-[11px] text-stone-500 truncate">
                Vista previa antes de descargar ·{' '}
                <span className="font-mono text-stone-700">{pdfPreview.filename}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {pdfPreview.blobUrl && (
              <>
                <a
                  href={pdfPreview.blobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
                  <span className="hidden sm:inline">Abrir</span>
                </a>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <FileDown className="w-4 h-4 text-amber-400" />
                  <span>Descargar PDF</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={closePdfPreview}
              aria-label="Cerrar vista previa"
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-200/70 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Contenido de Vista Previa */}
        <div className="flex-1 bg-stone-200/70 p-2 sm:p-4 overflow-hidden flex flex-col">
          {pdfPreview.loading && (
            <div className="h-[60vh] flex flex-col items-center justify-center gap-3 text-stone-600 text-xs">
              <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
              <span className="font-semibold">
                Generando vista previa del documento PDF...
              </span>
            </div>
          )}

          {!pdfPreview.loading && pdfPreview.error && (
            <div className="h-[40vh] flex flex-col items-center justify-center gap-3 text-center p-6">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md">
                <h4 className="font-bold text-stone-900 text-sm">
                  No se pudo cargar la vista previa
                </h4>
                <p className="text-xs text-rose-700">{pdfPreview.error}</p>
              </div>
            </div>
          )}

          {!pdfPreview.loading && !pdfPreview.error && pdfPreview.blobUrl && (
            <div className="flex-1 flex flex-col gap-2">
              <iframe
                src={pdfPreview.blobUrl}
                title={pdfPreview.title}
                className="w-full h-[64vh] sm:h-[72vh] rounded-2xl border border-stone-300 bg-white shadow-inner"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-stone-600">
                <span>
                  Revisa el documento antes de guardarlo en tu dispositivo.
                </span>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="font-bold text-amber-800 hover:underline inline-flex items-center gap-1"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Guardar copia ({pdfPreview.filename})</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
