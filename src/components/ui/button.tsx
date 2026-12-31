import { Slot } from "@radix-ui/react-slot";
export function Button({
  asChild,
  className = "",
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Tag = asChild ? Slot : "button";
  return <Tag className={"btn " + className} {...props} />;
}
