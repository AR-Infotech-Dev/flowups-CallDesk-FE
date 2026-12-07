const INPUT_BASE_CLASSES = "w-full min-w-0 rounded-sm border bg-white px-3 py-1.5 text-sm text-slate-700 shadow-none outline-none transition-colors placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 read-only:cursor-default";

export const getInputClasses = (error, { focusWithin = false } = {}) => {
  const stateClasses = focusWithin
    ? error
      ? "border-red-400 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100"
      : "border-slate-200 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100"
    : error
      ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
      : "border-slate-200 enabled:hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return `${INPUT_BASE_CLASSES} ${stateClasses}`;
};
