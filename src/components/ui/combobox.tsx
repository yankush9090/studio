"use client"

import * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"

export type ComboboxOption = {
  value: string;
  label: React.ReactNode;
};

interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  noResultsMessage?: string;
}

export function Combobox({
  options,
  value,
  onValueChange,
  placeholder,
  searchPlaceholder,
  noResultsMessage = "No results found.",
}: ComboboxProps) {
    const [open, setOpen] = React.useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [inputValue, setInputValue] = React.useState('');

    // When value prop changes, update the displayed input text
    React.useEffect(() => {
        setInputValue(value ? String(options.find(o => o.value === value)?.label ?? '') : '');
    }, [value, options]);

    // Handle clicks outside the combobox to close it
    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false);
                // On blur, reset input to reflect currently selected value
                setInputValue(value ? String(options.find(o => o.value === value)?.label ?? '') : '');
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [value, options]);

  return (
    <div ref={containerRef}>
        <Command shouldFilter={false} className="relative overflow-visible bg-transparent">
        <CommandInput
            value={inputValue}
            onValueChange={(search) => {
                setInputValue(search);
                setOpen(true);
                if (search === '' && onValueChange) {
                    onValueChange('');
                }
            }}
            onFocus={() => setOpen(true)}
            placeholder={searchPlaceholder || placeholder || 'Search...'}
            className="w-full"
        />
        {open && inputValue.length > 0 && (
            <div className="absolute w-full z-50 top-full mt-1 rounded-md border bg-popover text-popover-foreground shadow-md">
            <CommandList>
                <CommandEmpty>{noResultsMessage}</CommandEmpty>
                <CommandGroup>
                {options
                    .filter(option =>
                    String(option.label).toLowerCase().includes(inputValue.toLowerCase())
                    )
                    .map(option => (
                    <CommandItem
                        key={option.value}
                        value={String(option.label)}
                        onSelect={() => {
                            if (onValueChange) {
                                onValueChange(option.value);
                            }
                            setInputValue(String(option.label));
                            setOpen(false);
                        }}
                    >
                        <Check
                        className={cn(
                            "mr-2 h-4 w-4",
                            value === option.value ? "opacity-100" : "opacity-0"
                        )}
                        />
                        {option.label}
                    </CommandItem>
                    ))}
                </CommandGroup>
            </CommandList>
            </div>
        )}
        </Command>
    </div>
  )
}
