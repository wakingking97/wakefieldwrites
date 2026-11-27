"use client";

import { SIGNED_COPY_OPTIONS } from "@/lib/book";
import {
  CHRISTMAS_SHIPPING_NOTE,
  SALE_BOOK_HEADING,
  isSaleActive,
} from "@/lib/sale";
import { useClientNow } from "./useClientNow";

// Sale prices in the /book signed-copy card. Renders nothing outside the
// sale, so the card looks exactly as it does without a sale.
export default function SignedCopySalePrices() {
  const now = useClientNow();
  if (!now || !isSaleActive(now)) return null;

  return (
    <div className="mt-4 border-t border-line pt-4">
      <p className="font-serif text-base text-accent">{SALE_BOOK_HEADING}</p>
      <ul className="mt-2 space-y-1 text-sm text-foreground">
        {SIGNED_COPY_OPTIONS.map((o) => (
          <li key={o.name} className="flex justify-between gap-4">
            <span>{o.name}</span>
            <span className="whitespace-nowrap">
              <s className="text-muted">{o.price}</s>
              <span className="sr-only"> now </span>
              <span aria-hidden="true" className="text-muted"> &rarr; </span>
              <span className="font-medium text-accent">{o.salePrice}</span>
            </span>
          </li>
        ))}
      </ul>
      {CHRISTMAS_SHIPPING_NOTE && (
        <p className="mt-2 text-xs text-muted">{CHRISTMAS_SHIPPING_NOTE}</p>
      )}
    </div>
  );
}
