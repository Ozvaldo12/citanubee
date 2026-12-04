"use client";
import { X } from "lucide-react";
import { useEffect } from "react";

export function Modal({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  useEffect(() => { const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose(); if (open) window.addEventListener("keydown", handler); return () => window.removeEventListener("keydown", handler); }, [open, onClose]);
  if (!open) return null;
  return <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-[#020612]/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="modal-title" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className="glass my-auto w-full max-w-xl rounded-[26px] p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><h2 id="modal-title" className="font-display text-xl font-bold">{title}</h2><button className="icon-button" onClick={onClose} aria-label="Cerrar modal"><X size={19}/></button></div>{children}{footer && <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-white/10 pt-5">{footer}</div>}</div></div>;
}
