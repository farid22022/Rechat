import { AnimatePresence, motion } from "framer-motion";
import { Download, X } from "lucide-react";

const ImagePreviewModal = ({ file, onClose }) => (
  <AnimatePresence>
    {file && (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
        <motion.div initial={{ scale: 0.94 }} animate={{ scale: 1 }} exit={{ scale: 0.94 }} className="relative max-h-full max-w-5xl">
          <img src={file.url} alt={file.name} className="max-h-[82vh] rounded-3xl object-contain shadow-2xl" />
          <div className="absolute right-3 top-3 flex gap-2">
            <a className="icon-btn bg-white text-slate-900" href={file.url} download title="Download"><Download size={18} /></a>
            <button className="icon-btn bg-white text-slate-900" onClick={onClose} title="Close"><X size={18} /></button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

export default ImagePreviewModal;
