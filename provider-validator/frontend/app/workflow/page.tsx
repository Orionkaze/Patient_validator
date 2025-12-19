"use client";

import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Database, Search, ShieldCheck, FileCheck } from "lucide-react";

export default function WorkflowPage() {
  const steps = [
    {
      id: "ingest",
      title: "Data Ingestion Agent",
      icon: Database,
      desc: "Parses CSV, handles normalizing fields, and queues for validation.",
      color: "bg-blue-500"
    },
    {
      id: "validation",
      title: "Validation Agent",
      icon: Search,
      desc: "Queries NPI Registry, Google Maps, and Web Scrapers.",
      color: "bg-purple-500"
    },
    {
      id: "scoring",
      title: "Confidence Engine",
      icon: ShieldCheck,
      desc: "Calculates trust score (0-100) based on source convergence.",
      color: "bg-orange-500"
    },
    {
      id: "qa",
      title: "QA & Decision Agent",
      icon: FileCheck,
      desc: "Final verdict: Auto-Approve or Flag for Human Review.",
      color: "bg-green-500"
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Agent Workflow</h2>
        <p className="text-muted-foreground">Visualizing the multi-agent orchestration pipeline.</p>
      </div>

      <div className="relative">
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800" />
        
        <div className="space-y-12 relative">
          {steps.map((step, i) => (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.2 }}
              className="flex gap-8 items-start"
            >
              <div className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-4 border-white dark:border-slate-950 ${step.color} text-white shadow-lg`}>
                <step.icon size={24} />
              </div>
              
              <Card className="flex-1">
                <CardHeader>
                  <CardTitle className="text-lg">{step.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-500">{step.desc}</p>
                  <div className="mt-4 flex gap-2 text-xs">
                    <span className="px-2 py-1 bg-slate-100 rounded text-slate-600 font-mono">
                      Status: ACTIVE
                    </span>
                    <span className="px-2 py-1 bg-slate-100 rounded text-slate-600 font-mono">
                      Latency: ~200ms
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
