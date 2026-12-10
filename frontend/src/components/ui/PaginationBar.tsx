interface PaginationBarProps {
  paginaAtual: number;
  totalPaginas: number;
  totalItens: number;
  nomeItem?: string;
  itensPorPagina: number;
  opcoesPorPagina?: number[];
  onChangePagina: (novaPagina: number) => void;
  onChangeItensPorPagina: (novoTamanho: number) => void;
}

export function PaginationBar({
  paginaAtual,
  totalPaginas,
  totalItens,
  nomeItem = "itens",
  itensPorPagina,
  opcoesPorPagina = [5, 10, 20],
  onChangePagina,
  onChangeItensPorPagina,
}: PaginationBarProps) {
  if (totalItens <= 0) return null;

  const paginasSeguras = Math.max(1, totalPaginas);
  const paginaSegura = Math.min(Math.max(1, paginaAtual), paginasSeguras);

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-800 pt-4 text-xs text-neutral-400">
      <div className="flex flex-wrap items-center gap-3">
        <span>
          Página <strong className="text-neutral-200">{paginaSegura}</strong> de{" "}
          <strong className="text-neutral-200">{paginasSeguras}</strong> ({totalItens}{" "}
          {nomeItem})
        </span>

        <label className="flex items-center gap-1.5">
          <span>Por página:</span>
          <select
            value={itensPorPagina}
            onChange={(e) => onChangeItensPorPagina(Number(e.target.value))}
            className="rounded-lg border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs text-neutral-100 focus:border-amber-500 focus:outline-none"
          >
            {opcoesPorPagina.map((opcao) => (
              <option key={opcao} value={opcao}>
                {opcao}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={paginaSegura <= 1}
          onClick={() => onChangePagina(Math.max(1, paginaSegura - 1))}
          className="cursor-pointer rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-amber-500 hover:text-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Anterior
        </button>

        {Array.from({ length: paginasSeguras }, (_, i) => i + 1).map((numero) => (
          <button
            key={numero}
            type="button"
            onClick={() => onChangePagina(numero)}
            className={`h-8 w-8 cursor-pointer rounded-lg text-xs font-semibold transition ${
              numero === paginaSegura
                ? "bg-amber-500 text-neutral-950"
                : "border border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-neutral-700 hover:text-white"
            }`}
          >
            {numero}
          </button>
        ))}

        <button
          type="button"
          disabled={paginaSegura >= paginasSeguras}
          onClick={() => onChangePagina(Math.min(paginasSeguras, paginaSegura + 1))}
          className="cursor-pointer rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-amber-500 hover:text-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Próxima
        </button>
      </div>
    </div>
  );
}