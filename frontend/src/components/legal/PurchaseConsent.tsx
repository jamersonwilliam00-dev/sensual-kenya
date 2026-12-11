import { Checkbox } from '../ui/checkbox';

interface PurchaseConsentProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Retail, 18+ purchase disclaimer with the confirmation a buyer must tick before ordering. */
export function PurchaseConsent({ checked, onChange }: PurchaseConsentProps) {
  return (
    <div className="w-full space-y-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-left">
      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <Checkbox
          checked={checked}
          onCheckedChange={(value) => onChange(value === true)}
          className="mt-0.5"
          aria-label="I confirm I am 18 or older"
        />
        <span>
          I confirm I am <span className="font-semibold">18 years or older</span> and I am buying for my
          own personal use.
        </span>
      </label>
      <p className="text-xs leading-relaxed text-muted-foreground">
        <span className="font-semibold text-foreground">Disclaimer:</span> Sensual Kenya sells retail to
        adults aged 18 and over only. Our products are for adult personal use, are not medical devices
        and should be used as directed. We may cancel an order if we believe the buyer is under 18.
      </p>
    </div>
  );
}
