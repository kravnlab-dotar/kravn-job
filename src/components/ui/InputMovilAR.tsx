'use client';

import React, { useEffect, useRef, useState } from 'react';

interface InputMovilARProps {
  value: string;
  onChange: (valorInternacional: string) => void;
  required?: boolean;
  variante?: 'dark' | 'light';
  placeholderCodigo?: string;
  placeholderNumero?: string;
}

function parsearValorInicial(val: string): { cod: string; num: string } {
  const match = val.match(/\+54\s*\((\d*)\)\s*(\d*)/);
  if (match) {
    return { cod: match[1] ?? '', num: match[2] ?? '' };
  }
  const soloDigitos = val.replace(/\D/g, '').replace(/^549?/, '').replace(/^0/, '');
  if (!soloDigitos) return { cod: '', num: '' };
  const lenCod = soloDigitos.startsWith('11') ? 2 : 4;
  return {
    cod: soloDigitos.slice(0, lenCod),
    num: soloDigitos.slice(lenCod),
  };
}

export default function InputMovilAR({
  value,
  onChange,
  required = false,
  variante = 'dark',
  placeholderCodigo = '3755',
  placeholderNumero = '410654',
}: InputMovilARProps) {
  const inicial = parsearValorInicial(value);
  const [codigo, setCodigo] = useState(inicial.cod);
  const [numero, setNumero] = useState(inicial.num);
  const numeroRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!value) {
      setCodigo('');
      setNumero('');
    }
  }, [value]);

  const emitir = (nuevoCod: string, nuevoNum: string) => {
    if (!nuevoCod && !nuevoNum) {
      onChange('');
      return;
    }
    onChange(`+54 (${nuevoCod}) ${nuevoNum}`.trim());
  };

  const handleCodigoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let limpio = e.target.value.replace(/\D/g, '');
    if (limpio.startsWith('0') && limpio.length > 1) {
      limpio = limpio.slice(1);
    }
    limpio = limpio.slice(0, 4);
    setCodigo(limpio);
    emitir(limpio, numero);

    // Salto automático al número si completó 4 dígitos o AMBA (11)
    if (limpio.length === 4 || limpio === '11') {
      numeroRef.current?.focus();
    }
  };

  const handleNumeroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let limpio = e.target.value.replace(/\D/g, '');
    if (limpio.startsWith('15') && limpio.length > 6) {
      limpio = limpio.slice(2);
    }
    limpio = limpio.slice(0, 8);
    setNumero(limpio);
    emitir(codigo, limpio);
  };

  const esDark = variante === 'dark';

  return (
    <div
      className={`flex items-center overflow-hidden rounded-xl border text-sm transition focus-within:border-orange-500 ${
        esDark
          ? 'border-slate-700 bg-slate-950 text-white'
          : 'border-slate-300 bg-white text-slate-900'
      }`}
    >
      <span
        className={`shrink-0 border-r px-3 py-2 text-xs font-extrabold select-none ${
          esDark
            ? 'border-slate-800 bg-slate-900 text-orange-400'
            : 'border-slate-200 bg-slate-100 text-blue-950'
        }`}
      >
        +54
      </span>

      <div className="flex items-center pl-2.5">
        <span className="text-xs font-bold text-slate-400 select-none">(</span>
        <input
          type="text"
          inputMode="numeric"
          required={required}
          aria-label="Código de área sin 0"
          placeholder={placeholderCodigo}
          value={codigo}
          onChange={handleCodigoChange}
          className={`w-12 bg-transparent px-1 py-2 text-center text-sm font-semibold focus:outline-none ${
            esDark ? 'text-white placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'
          }`}
        />
        <span className="text-xs font-bold text-slate-400 select-none">)</span>
      </div>

      <input
        ref={numeroRef}
        type="tel"
        inputMode="numeric"
        required={required}
        aria-label="Número de móvil sin 15"
        placeholder={placeholderNumero}
        value={numero}
        onChange={handleNumeroChange}
        className={`min-w-0 flex-1 bg-transparent px-2.5 py-2 text-sm font-semibold focus:outline-none ${
          esDark ? 'text-white placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'
        }`}
      />
    </div>
  );
}