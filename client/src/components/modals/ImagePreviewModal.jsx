import { AnimatePresence, motion } from "framer-motion";
import { Download, X } from "lucide-react";

const ImagePreviewModal = ({ file, onClose }) => (
  <AnimatePresence>
    {file && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex h-dvh items-center justify-center overflow-hidden bg-slate-950/90 p-2 sm:p-4">
        <motion.div initial={{ scale: 0.94 }} animate={{ scale: 1 }} exit={{ scale: 0.94 }} className="relative flex max-h-dvh w-full max-w-5xl items-center justify-center">
          <img src={file.url} alt={file.name} className="max-h-[92dvh] max-w-full rounded-2xl object-contain shadow-2xl sm:max-h-[86vh] sm:rounded-3xl" />
          <div className="absolute right-2 top-2 flex gap-2 sm:right-3 sm:top-3">
            <a className="icon-btn h-11 w-11 bg-white text-slate-900" href={file.url} download title="Download" aria-label="Download image"><Download size={18} /></a>
            <button className="icon-btn h-11 w-11 bg-white text-slate-900" onClick={onClose} title="Close" aria-label="Close image preview"><X size={18} /></button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

export default ImagePreviewModal;
