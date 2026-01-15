"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, Filter, UserCheck, AlertCircle, FileSpreadsheet, RefreshCw, X, MapPin, Phone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Provider {
  id: string | number;
  full_name_validated: string;
  raw_id: string;
  specialty_validated: string;
  address_validated: string;
  confidence_score: number;
  validation_status: string;
  phone_validated?: string;
  flag_reasons?: string[];
  evidence_data?: Record<string, unknown>;
}

export default function ProvidersPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [filter, setFilter] = useState("ALL"); // ALL, VERIFIED, NEEDS_REVIEW
  const [uploading, setUploading] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showToast, setShowToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  const loadProviders = useCallback(async () => {
    try {
      // Fetch all for now, client side filter or multiple API calls
      const data = await api.getProviders();
      setProviders(data);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    loadProviders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => setShowToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploading(true);
      try {
        const res = await api.uploadProviders(e.target.files[0]);
        // Trigger validation immediately for demo
        await api.triggerValidation(res.batch_id);
        
        // Poll for updates (simple delay for demo)
        setTimeout(() => {
          loadProviders();
          setUploading(false);
          const skipped = res.skipped_count ? ` (${res.skipped_count} skipped)` : "";
          setShowToast({ message: `Batch processed successfully!${skipped}`, type: "success" });
        }, 3000); 
      } catch (err) {
        console.error(err);
        setShowToast({ message: "Upload failed. Check backend.", type: "error" });
      } finally {
        // Reset input to allow re-uploading the same file
        e.target.value = "";
      }
    }
  };

  const filteredProviders = providers.filter(p => {
    if (filter === "ALL") return true;
    return p.validation_status === filter;
  });

  return (
    <div className="space-y-6 relative min-h-screen pb-20">
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className={`fixed top-4 right-4 z-[100] px-6 py-3 rounded-lg shadow-xl font-medium text-white ${
              showToast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
            }`}
          >
            {showToast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
            Providers
          </h2>
          <p className="text-muted-foreground mt-1">Manage and validate provider directory data.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
           <input 
             type="file" 
             ref={fileInputRef} 
             className="hidden" 
             accept=".csv"
             onChange={handleUpload} 
           />
           <Button 
             onClick={() => fileInputRef.current?.click()} 
             disabled={uploading}
             className="w-full md:w-auto relative overflow-hidden group transition-all hover:shadow-lg hover:ring-2 hover:ring-offset-2 hover:ring-primary"
           >
             <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer" />
             {uploading ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4 animate-spin" />}
             {uploading ? "Processing..." : "Upload CSV"}
           </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4 bg-white/50 p-2 rounded-lg backdrop-blur mx-[-8px]">
        {["ALL", "VERIFIED", "NEEDS_REVIEW"].map((status) => (
          <Button 
            key={status} 
            variant={filter === status ? "default" : "ghost"}
            onClick={() => setFilter(status)}
            size="sm"
            className="transition-all duration-300"
          >
            {status === "ALL" && <Filter className="mr-2 h-3 w-3" />}
            {status === "VERIFIED" && <UserCheck className="mr-2 h-3 w-3" />}
            {status === "NEEDS_REVIEW" && <AlertCircle className="mr-2 h-3 w-3" />}
            {status.replace("_", " ")}
            <Badge variant="secondary" className="ml-2 h-5 min-w-5 px-1">
              {status === "ALL" 
                ? providers.length 
                : providers.filter(p => p.validation_status === status).length}
            </Badge>
          </Button>
        ))}
      </div>

      <Card className="border-0 shadow-xl ring-1 ring-slate-200 dark:ring-slate-800 overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50/80 dark:bg-slate-800/80 text-muted-foreground uppercase text-xs font-semibold backdrop-blur">
                <tr>
                  <th className="px-6 py-4">Provider</th>
                  <th className="px-6 py-4">Specialty</th>
                  <th className="px-6 py-4">Address</th>
                  <th className="px-6 py-4">Confidence</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <AnimatePresence initial={false}>
                  {filteredProviders.map((p, i) => (
                    <motion.tr 
                      key={p.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.05, duration: 0.2 }}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                    >
                      <td className="px-6 py-4 font-medium">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-md">
                            {(p.full_name_validated || "?").charAt(0)}
                          </div>
                          <div>
                            <div>{p.full_name_validated || "Unknown Provider"}</div>
                            <div className="text-[10px] text-muted-foreground font-mono bg-slate-100 dark:bg-slate-800 px-1 rounded inline-block mt-0.5">
                              {p.raw_id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">{p.specialty_validated}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-muted-foreground max-w-[200px]">
                          <MapPin size={12} className="shrink-0" />
                          <span className="truncate">{p.address_validated}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                           <div className="w-24 bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                             <motion.div 
                               initial={{ width: 0 }}
                               animate={{ width: `${p.confidence_score}%` }}
                               transition={{ duration: 1, ease: "easeOut" }}
                               className={`h-full rounded-full ${
                                 p.confidence_score > 80 ? 'bg-gradient-to-r from-green-500 to-emerald-400' : 
                                 p.confidence_score > 50 ? 'bg-gradient-to-r from-yellow-500 to-amber-400' : 
                                 'bg-gradient-to-r from-red-500 to-orange-400'
                               }`} 
                             />
                           </div>
                           <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{p.confidence_score}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge 
                          variant={p.validation_status === "VERIFIED" ? "default" : "secondary"}
                          className={`
                            ${p.validation_status === "VERIFIED" ? "bg-green-100 text-green-700 hover:bg-green-200 border-green-200" : ""}
                            ${p.validation_status === "NEEDS_REVIEW" ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-yellow-200" : ""}
                          `}
                        >
                          {p.validation_status === "VERIFIED" && <UserCheck size={12} className="mr-1" />}
                          {p.validation_status === "NEEDS_REVIEW" && <AlertCircle size={12} className="mr-1" />}
                          {p.validation_status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => setSelectedProvider(p)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          Analyze
                        </Button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>

                {filteredProviders.length === 0 && (
                  <tr>
                     <td colSpan={6} className="text-center py-20 text-muted-foreground">
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="flex flex-col items-center gap-4"
                        >
                          <div className="h-24 w-24 bg-slate-50 rounded-full flex items-center justify-center mb-2">
                             <FileSpreadsheet className="h-12 w-12 text-slate-300" />
                          </div>
                          <p className="text-lg font-medium text-slate-900 border-b-2 border-transparent hover:border-blue-500 transition-all cursor-default">
                             No providers found
                          </p>
                          <p className="text-sm max-w-sm">
                             Upload a CSV file to begin the validation process. The AI agents are ready to work.
                          </p>
                        </motion.div>
                     </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <AnimatePresence>
        {selectedProvider && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProvider(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="absolute right-4 top-4 z-20">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="rounded-full hover:bg-slate-100"
                  onClick={() => setSelectedProvider(null)}
                >
                  <X size={20} />
                </Button>
              </div>

              <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50">
                <div className="flex items-start gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                    {(selectedProvider.full_name_validated || "?").charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                      {selectedProvider.full_name_validated || "Unknown Provider"}
                    </h2>
                    <div className="flex items-center gap-3 mt-2">
                      <Badge variant="outline" className="bg-white">NPI: {selectedProvider.raw_id}</Badge>
                      <Badge 
                         variant={selectedProvider.validation_status === "VERIFIED" ? "default" : "destructive"}
                         className={selectedProvider.validation_status === "VERIFIED" ? "bg-green-100 text-green-700 hover:bg-green-200 border-green-200" : "bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-yellow-200"}
                      >
                         {selectedProvider.validation_status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Contact Info</h4>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                        <MapPin className="text-blue-500 mt-0.5" size={18} />
                        <div>
                          <div className="text-sm font-medium">Address</div>
                          <div className="text-sm text-slate-600 dark:text-slate-300">{selectedProvider.address_validated}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                        <Phone className="text-blue-500" size={18} />
                        <div>
                          <div className="text-sm font-medium">Phone</div>
                          <div className="text-sm text-slate-600 dark:text-slate-300">{selectedProvider.phone_validated || "N/A"}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Validation Score</h4>
                    <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-center relative overflow-hidden">
                       <div className="relative z-10">
                         <div className="text-4xl font-black text-slate-900 dark:text-white mb-1">
                           {selectedProvider.confidence_score}
                           <span className="text-lg text-slate-400 font-normal">/100</span>
                         </div>
                         <div className="text-xs font-medium text-slate-500 uppercase tracking-widest">Confidence Level</div>
                       </div>
                       
                       <div className="absolute inset-0 opacity-10 bg-gradient-to-br from-blue-500 to-indigo-500" />
                       <motion.div 
                         initial={{ height: 0 }}
                         animate={{ height: `${selectedProvider.confidence_score}%` }}
                         className="absolute bottom-0 left-0 right-0 bg-blue-500/10 transition-all duration-1000"
                       />
                    </div>
                  </div>
                </div>

                {selectedProvider.flag_reasons && selectedProvider.flag_reasons.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Analysis & Risks</h4>
                    <div className="space-y-3">
                      {/* AI Reasoning Section */}
                      {selectedProvider.flag_reasons.filter(r => r.startsWith("AI:")).map((r, i) => (
                         <motion.div 
                           key={`ai-${i}`}
                           initial={{ opacity: 0, x: -20 }}
                           animate={{ opacity: 1, x: 0 }}
                           className="bg-gradient-to-r from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30 p-4 rounded-xl border border-violet-200 dark:border-violet-800"
                         >
                            <div className="flex items-start gap-3">
                               <div className="bg-violet-600 rounded-lg p-1.5 shrink-0 mt-0.5">
                                 <RefreshCw size={16} className="text-white animate-pulse-slow" /> 
                               </div>
                               <div>
                                 <h5 className="text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wide mb-1">AI Reasoning</h5>
                                 <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                                   {r.replace("AI:", "").trim()}
                                 </p>
                               </div>
                            </div>
                         </motion.div>
                      ))}

                      {/* Standard Rules */}
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-xl p-4">
                        <ul className="space-y-2">
                          {selectedProvider.flag_reasons.filter(r => !r.startsWith("AI:")).map((r, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-red-700 dark:text-red-400">
                              <AlertCircle size={16} className="mt-0.5 shrink-0" />
                              {r}
                            </li>
                          ))}
                          {selectedProvider.flag_reasons.filter(r => !r.startsWith("AI:")).length === 0 && (
                            <li className="text-sm text-slate-500 italic">No hard rules triggered.</li>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                   <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Raw Evidence</h4>
                   <div className="bg-slate-950 rounded-xl p-4 overflow-hidden shadow-inner">
                      <pre className="text-xs text-blue-200 font-mono overflow-auto max-h-60">
                         {JSON.stringify(selectedProvider.evidence_data, null, 2)}
                      </pre>
                   </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
