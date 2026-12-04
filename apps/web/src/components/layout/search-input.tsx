
"use client";

import { Search, X } from "lucide-react";
import { useState } from "react";

interface SearchInputProps {
  placeholder?: string;
  onSearch?: (value: string) => void;
  className?: string;
}

export default function SearchInput({
  placeholder = "Search anything...",
  onSearch,
  className = "",
}: SearchInputProps) {
  const [query, setQuery] = useState("");

  const handleSearch = (value: string) => {
    setQuery(value);
    onSearch?.(value);
  };

  return (
    <div
      className={`flex h-10 w-full max-w-md items-center gap-2 rounded-lg border border-[#334155] bg-[#151D2B] px-3 transition-colors focus-within:border-[#0D8BFF] ${className}`}
    >
      <Search size={18} className="shrink-0 text-[#94A3B8]" />

      <input
        type="search"
        value={query}
        onChange={(event) => handleSearch(event.target.value)}
        placeholder={placeholder}
        aria-label="Search"
        className="min-w-0 flex-1 bg-transparent text-sm text-[#F8FAFC] outline-none placeholder:text-[#64748B]"
      />

      {query && (
        <button
          type="button"
          onClick={() => handleSearch("")}
          aria-label="Clear search"
          className="text-[#94A3B8] hover:text-white"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
