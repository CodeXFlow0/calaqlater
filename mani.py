#!/usr/bin/env python3
# CalaQelater - tiny CLI calculator (mani.py)
#
# Usage:
#   - Run: python mani.py
#   - Type expressions using digits and + - * / ( ) .
#   - Press Enter to evaluate. Type 'exit' or Ctrl+C to quit.

import re

ALLOWED = re.compile(r'^[0-9+\-*/().\s]+$')

def safe_eval(expr: str) -> float:
    expr = expr.replace('×','*').replace('÷','/')
    if not ALLOWED.match(expr):
        raise ValueError("Only digits and + - * / ( ) . allowed.")
    # Evaluate in a restricted scope
    return eval(expr, {"__builtins__":None}, {})

def main():
    print("CalaQelater CLI (mani.py) — type an expression or 'exit'")
    while True:
        try:
            s = input("> ").strip()
            if s.lower() in ("exit","quit"): break
            if not s: continue
            val = safe_eval(s)
            # Normalize float display a bit
            if isinstance(val, float):
                try:
                    print(float(f"{val:.12g}"))
                except Exception:
                    print(val)
            else:
                print(val)
        except KeyboardInterrupt:
            print("\\nBye!"); break
        except Exception as e:
            print("Error:", e)

if __name__ == "__main__":
    main()
