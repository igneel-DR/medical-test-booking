import React from "react";
import PhoneInput from "react-phone-input-2";
import type { PhoneInputProps } from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { cn, FieldError, FieldHelperText, FieldClearButton } from "rizzui";

const labelStyles = {
  size: {
    sm: "text-xs mb-1",
    md: "text-sm mb-1.5",
    lg: "text-sm mb-1.5",
    xl: "text-base mb-2",
  },
};

const inputStyles = {
  base: "block peer !w-full focus:outline-none transition duration-200 file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input bg-transparent !text-base shadow-xs disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
  error:
    "!border-destructive hover:enabled:!border-destructive focus:enabled:!border-destructive focus:!ring-destructive/20 dark:focus:enabled:!ring-destructive/40",
  size: {
    sm: "py-1 !text-xs !h-8 !leading-[32px]",
    md: "py-2 !text-sm !h-10 !leading-[40px]",
    lg: "py-2 !text-base !h-12 !leading-[48px]",
    xl: "py-2.5 !text-base !h-14 !leading-[56px]",
  },
  rounded: {
    none: "!rounded-none",
    sm: "!rounded-sm",
    md: "!rounded-md",
    lg: "!rounded-lg",
    pill: "!rounded-full",
  },
  variant: {
    flat: "!border-0 focus-visible:!ring-ring/50 focus-visible:!ring-[3px] placeholder:!opacity-90 read-only:focus:!ring-0 !bg-muted hover:enabled:!bg-muted/90 !text-foreground dark:!bg-muted/20",
    outline:
      "!bg-transparent focus-visible:!border-ring focus-visible:!ring-ring/50 focus-visible:!ring-[3px] !border !border-input read-only:!border-input read-only:focus:!ring-0 placeholder:!text-muted-foreground hover:!border-primary focus:!border-primary",
    text: "!border-0 focus-visible:!ring-ring/50 focus-visible:!ring-[3px] !bg-transparent hover:!text-primary-dark !text-primary",
  },
};

const buttonStyles = {
  base: "!border-0 !bg-transparent !static [&>.selected-flag]:!absolute [&>.selected-flag]:!top-[1px] [&>.selected-flag]:!bottom-[1px] [&>.selected-flag]:!left-[1px] [&>.selected-flag.open]:!bg-transparent [&>.selected-flag:hover]:!bg-transparent [&>.selected-flag:focus]:!bg-transparent dark:[&>.selected-flag]:!bg-input/30",
  size: {
    sm: "[&>.selected-flag]:!h-[30px]",
    md: "[&>.selected-flag]:!h-[38px]",
    lg: "[&>.selected-flag]:!h-[46px]",
    xl: "[&>.selected-flag]:!h-[54px]",
  },
};

const dropdownStyles = {
  base: "!shadow-xl !text-sm !max-h-[216px] !w-full !my-1.5 !bg-background dark:!bg-background/95 dark:!text-foreground dark:!border dark:!border-border [&>.no-entries-message]:!text-center [&>.divider]:!border-border",
  rounded: {
    none: "!rounded-sm",
    sm: "!rounded",
    md: "!rounded-md",
    lg: "!rounded-lg",
    pill: "!rounded-xl",
  },
  searchBox:
    "!pr-2.5 !bg-background dark:!bg-background [&>.search-box]:!w-full [&>.search-box]:!m-0 [&>.search-box]:!px-3 [&>.search-box]:!py-1 [&>.search-box]:!text-sm [&>.search-box]:!capitalize [&>.search-box]:!h-9 [&>.search-box]:!leading-[36px] [&>.search-box]:!rounded-md [&>.search-box]:!bg-transparent [&>.search-box]:!border-input [&>.search-box:focus]:!border-primary/70 [&>.search-box:focus]:!ring-0 [&>.search-box]:placeholder:!text-muted-foreground dark:[&>.search-box]:!text-foreground",
  highlightListColor:
    "[&>li.country.highlight]:!bg-primary/10 [&>li.country:hover]:!bg-primary/10 dark:[&>li.country]:!text-foreground dark:[&>li.country.highlight]:!bg-primary/20 dark:[&>li.country:hover]:!bg-primary/20",
  countryList:
    "dark:[&>li.country]:!text-foreground dark:[&>li.country]:hover:!text-foreground dark:[&>.country-name]:!text-foreground dark:[&>.dial-code]:!text-foreground/70",
};

const clearIconStyles = {
  base: "absolute right-2 group-hover/phone-number:visible group-hover/phone-number:translate-x-0 group-hover/phone-number:opacity-100 text-muted-foreground hover:text-foreground",
  position: {
    sm: "top-[9px]",
    md: "top-3",
    lg: "top-4",
    xl: "top-5",
  },
};

export interface PhoneNumberProps
  extends Omit<
    PhoneInputProps,
    | "inputClass"
    | "buttonClass"
    | "containerClass"
    | "dropdownClass"
    | "searchClass"
    | "enableSearch"
    | "disableSearchIcon"
  > {
  label?: React.ReactNode;
  error?: string;
  size?: keyof typeof inputStyles.size;
  rounded?: keyof typeof inputStyles.rounded;
  variant?: keyof typeof inputStyles.variant;
  color?: keyof (typeof inputStyles.variant)["outline"];
  clearable?: boolean;
  enableSearch?: boolean;
  onClear?: (event: React.MouseEvent) => void;
  labelClassName?: string;
  inputClassName?: string;
  buttonClassName?: string;
  dropdownClassName?: string;
  searchClassName?: string;
  helperClassName?: string;
  errorClassName?: string;
  helperText?: React.ReactNode;
  className?: string;
}

const PhoneNumber = ({
  size = "md",
  rounded = "md",
  variant = "outline",
  label,
  helperText,
  error,
  clearable,
  onClear,
  enableSearch = true,
  labelClassName,
  inputClassName,
  buttonClassName,
  dropdownClassName,
  searchClassName,
  helperClassName,
  errorClassName,
  className,
  ...props
}: PhoneNumberProps) => (
  <div className={cn("rizzui-phone-number", className)}>
    {label && (
      <label
        className={cn(
          "block font-medium text-foreground",
          labelStyles.size[size],
          labelClassName
        )}
      >
        {label}
      </label>
    )}

    <div className="relative group/phone-number">
      <PhoneInput
        inputClass={cn(
          inputStyles.base,
          inputStyles.size[size],
          inputStyles.rounded[rounded],
          inputStyles.variant[variant],
          error && inputStyles.error,
          inputClassName
        )}
        buttonClass={cn(
          buttonStyles.base,
          buttonStyles.size[size],
          // @ts-ignore
          props.inputProps?.disabled && "pointer-events-none",
          // @ts-ignore
          props.inputProps?.readOnly && "pointer-events-none",
          buttonClassName
        )}
        dropdownClass={cn(
          dropdownStyles.base,
          dropdownStyles.rounded[rounded],
          dropdownStyles.highlightListColor,
          dropdownStyles.countryList,
          dropdownClassName
        )}
        searchClass={cn(dropdownStyles.searchBox, searchClassName)}
        enableSearch={enableSearch}
        disableSearchIcon
        {...props}
      />

      {clearable && (
        <FieldClearButton
          size={size}
          onClick={onClear}
          className={cn(clearIconStyles.base, clearIconStyles.position[size])}
        />
      )}
    </div>

    {!error && helperText && (
      <FieldHelperText size={size} className={cn("text-muted-foreground", helperClassName)}>
        {helperText}
      </FieldHelperText>
    )}

    {error && (
      <FieldError size={size} error={error} className={cn("text-destructive", errorClassName)} />
    )}
  </div>
);

PhoneNumber.displayName = "PhoneNumber";
export default PhoneNumber;