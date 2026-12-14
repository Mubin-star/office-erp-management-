import { useState } from 'react';
import { Check, Code2, Copy, FolderTree, Terminal } from 'lucide-react';
import { API_ENDPOINTS, CODE_MODULES, PROJECT_TREE } from '../data/erpData';

export function CodingSection() {
  const [selectedModuleId, setSelectedModuleId] = useState(CODE_MODULES[0].id);
  const [selectedEndpointId, setSelectedEndpointId] = useState(API_ENDPOINTS[0].id);
  const [copiedCode, setCopiedCode] = useState(false);

  const activeCode =
    CODE_MODULES.find((m) => m.id === selectedModuleId) ?? CODE_MODULES[0];
  const activeEndpoint =
    API_ENDPOINTS.find((ep) => ep.id === selectedEndpointId) ?? API_ENDPOINTS[0];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeCode.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore if clipboard permission is unavailable
    }
  };

  return (
    <section id="coding" className="py-16 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 space-y-16">
        {/* Heading */}
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-medium text-blue-700 font-mono tabular-nums">
            04. Implementation Architecture &amp; Coding Details
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 headline-balance">
            Modular Codebase Structure, Service Patterns &amp; REST API Contract
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Production TypeScript and SQL implementation patterns linking the UML domain model to
            expressive backend controllers, RBAC middleware, ACID transactions, and React client
            hooks.
          </p>
        </div>

        {/* Project Tree + Tabbed Code Viewer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Directory Tree & Module Selector (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <FolderTree className="w-4 h-4 text-blue-700" aria-hidden="true" />
                <span>Modular Repository Layout</span>
              </div>
              <div className="space-y-1.5 pt-1">
                {PROJECT_TREE.map((item) => (
                  <div key={item.path} className="text-xs">
                    <div className="font-mono font-medium text-slate-800 whitespace-pre">
                      {item.path}
                    </div>
                    <div className="text-slate-500 pl-4">{item.note}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500">
                Select Implementation Module
              </p>
              {CODE_MODULES.map((mod) => {
                const isSelected = mod.id === activeCode.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSelectedModuleId(mod.id)}
                    className={`w-full text-left px-4 py-3 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold truncate">
                        {mod.fileName}
                      </span>
                      <span
                        className={`text-xs shrink-0 ${
                          isSelected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {mod.layer}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Source Code Inspector (8 cols) */}
          <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden text-slate-100">
            <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                  <Code2 className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
                  <span>{activeCode.fileName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeCode.layer} Layer</span>
                </div>
                <h3 className="font-display text-base font-semibold text-white">
                  {activeCode.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 rounded-md hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
              >
                {copiedCode ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
              </button>
            </div>

            <div className="px-5 py-3 bg-slate-900/70 border-b border-slate-800 text-xs text-slate-300 leading-relaxed">
              {activeCode.description}
            </div>

            <pre className="p-5 font-mono text-xs leading-relaxed overflow-x-auto text-slate-100 max-h-[480px]">
              <code>{activeCode.code}</code>
            </pre>
          </div>
        </div>

        {/* REST API Endpoints & JSON Contract Inspector */}
        <div className="space-y-6">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              RESTful API Endpoints &amp; Payload Contracts
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Select any endpoint row to inspect its JSON request schema and deterministic response
              payload.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            {/* Endpoint Table */}
            <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4 w-20">Method</th>
                      <th className="py-3 px-4">Endpoint Path</th>
                      <th className="py-3 px-4 w-44">Authorized Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                    {API_ENDPOINTS.map((ep) => {
                      const isSelected = ep.id === activeEndpoint.id;
                      const methodColor =
                        ep.method === 'GET'
                          ? 'text-emerald-700'
                          : ep.method === 'POST'
                          ? 'text-blue-700'
                          : 'text-amber-700';

                      return (
                        <tr
                          key={ep.id}
                          onClick={() => setSelectedEndpointId(ep.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className={`py-3.5 px-4 font-mono text-xs font-bold ${methodColor}`}>
                            {ep.method}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-mono text-xs font-semibold text-slate-900">
                              {ep.path}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">{ep.summary}</div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                            {ep.authRole}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* JSON Request / Response Inspector */}
            <div className="xl:col-span-5 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden text-slate-100">
              <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-white flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
                  {activeEndpoint.method} {activeEndpoint.path}
                </span>
                <span className="text-xs text-slate-400">{activeEndpoint.module}</span>
              </div>

              <div className="p-5 space-y-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-mono text-slate-400">Request Body / Query</div>
                  <pre className="p-3.5 rounded-lg bg-slate-900 font-mono text-xs text-slate-200 overflow-x-auto">
                    <code>{activeEndpoint.requestSample}</code>
                  </pre>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-mono text-emerald-400">200 OK JSON Response</div>
                  <pre className="p-3.5 rounded-lg bg-slate-900 font-mono text-xs text-slate-100 overflow-x-auto">
                    <code>{activeEndpoint.responseSample}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
