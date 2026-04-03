'use client'

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { useDebounced } from '@/hooks/use-debounce'
import { cn } from '@/lib/utils'

type AutocompleteFieldProps = {
  id?: string
  label: string
  icon: React.ReactNode
  placeholder: string
  value: string
  onChange: (value: string) => void
  mode: 'static' | 'async'
  staticOptions?: readonly string[]
  fetchSuggestions?: (query: string) => Promise<string[]>
  debounceMs?: number
  maxSuggestions?: number
  showAllOnEmpty?: boolean
}

export function AutocompleteField({
  id: propId,
  label,
  icon,
  placeholder,
  value,
  onChange,
  mode,
  staticOptions = [],
  fetchSuggestions,
  debounceMs = 350,
  maxSuggestions,
  showAllOnEmpty = false,
}: AutocompleteFieldProps) {
  const autoId = useId()
  const id = propId ?? autoId
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(0)
  const [asyncSuggestions, setAsyncSuggestions] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 })
  const wrapRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const debounced = useDebounced(value, debounceMs)

  useEffect(() => setMounted(true), [])

  const staticFiltered = useMemo(() => {
    if (mode !== 'static') return []
    const q = value.trim().toLowerCase()
    if (!q) {
      return showAllOnEmpty ? staticOptions : staticOptions.slice(0, maxSuggestions || 8)
    }
    const filtered = staticOptions.filter((opt) => opt.toLowerCase().includes(q))
    return maxSuggestions ? filtered.slice(0, maxSuggestions) : filtered
  }, [mode, staticOptions, value, maxSuggestions, showAllOnEmpty])

  useEffect(() => {
    if (mode !== 'async' || !fetchSuggestions) return
    if (debounced.trim().length < 2) {
      setAsyncSuggestions([])
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    fetchSuggestions(debounced.trim())
      .then((list) => {
        if (!cancelled) {
          const limited = maxSuggestions ? list.slice(0, maxSuggestions) : list
          setAsyncSuggestions(limited)
        }
      })
      .catch(() => {
        if (!cancelled) setAsyncSuggestions([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [mode, debounced, fetchSuggestions, maxSuggestions])

  const suggestions = mode === 'static' ? staticFiltered : asyncSuggestions
  const showList = open && suggestions.length > 0

  const updateMenuPosition = useCallback(() => {
    const el = wrapRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setMenuPos({ top: r.bottom + 4, left: r.left, width: r.width })
  }, [])

  useLayoutEffect(() => {
    if (!showList) return
    updateMenuPosition()
  }, [showList, suggestions, value, updateMenuPosition])

  useEffect(() => {
    if (!showList) return
    updateMenuPosition()
    window.addEventListener('scroll', updateMenuPosition, true)
    window.addEventListener('resize', updateMenuPosition)
    return () => {
      window.removeEventListener('scroll', updateMenuPosition, true)
      window.removeEventListener('resize', updateMenuPosition)
    }
  }, [showList, updateMenuPosition])

  useEffect(() => {
    setHighlight(0)
  }, [suggestions])

  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      const t = e.target as Node
      if (wrapRef.current?.contains(t) || listRef.current?.contains(t)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onDocMouseDown)
    return () => document.removeEventListener('mousedown', onDocMouseDown)
  }, [])

  const pick = useCallback(
    (text: string) => {
      onChange(text)
      setOpen(false)
    },
    [onChange]
  )

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!showList) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlight((h) => Math.min(h + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight((h) => Math.max(h - 1, 0))
    } else if (e.key === 'Enter' && suggestions[highlight]) {
      e.preventDefault()
      pick(suggestions[highlight])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const listNode =
    mounted &&
    showList &&
    typeof document !== 'undefined' &&
    createPortal(
      <ul
        ref={listRef}
        id={`${id}-listbox`}
        role="listbox"
        style={{
          position: 'fixed',
          top: menuPos.top,
          left: menuPos.left,
          width: Math.max(menuPos.width, 200),
          zIndex: 9999,
        }}
        className="bg-popover text-popover-foreground max-h-[min(400px,50vh)] overflow-auto rounded-md border py-1 shadow-lg"
      >
        {suggestions.map((text, i) => (
          <li
            key={`${text}-${i}`}
            role="option"
            aria-selected={i === highlight}
            className={cn(
              'cursor-pointer px-3 py-2 text-sm outline-none',
              i === highlight ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/80'
            )}
            onMouseEnter={() => setHighlight(i)}
            onMouseDown={(e) => {
              e.preventDefault()
              pick(text)
            }}
          >
            {text}
          </li>
        ))}
      </ul>,
      document.body
    )

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div ref={wrapRef} className="relative">
        <div className="relative">
          <span className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2">
            {icon}
          </span>
          <Input
            id={id}
            role="combobox"
            aria-expanded={showList}
            aria-controls={`${id}-listbox`}
            aria-autocomplete="list"
            placeholder={placeholder}
            value={value}
            onChange={(e) => {
              onChange(e.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            className={cn('pl-10 pr-9')}
          />
          <span className="text-muted-foreground pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
            {loading ? <Spinner className="size-4" /> : <ChevronDown className="size-4 opacity-50" />}
          </span>
        </div>
        {listNode}
      </div>
    </Field>
  )
}
