import { Button, Text } from "@medusajs/ui"
import { useTranslation } from "react-i18next"
import { errorText } from "./access"

/** A list that did not load. A refusal by role gets a plain line and no Retry, since retrying cannot help. */
export function LoadError({ error, onRetry, className = "" }: { error: any; onRetry: () => void; className?: string }) {
  const { t } = useTranslation()
  if (error?.status === 403) return <Text size="small" className={`text-ui-fg-subtle ${className}`}>{t("rr.no_access")}</Text>
  return (
    <div className={`flex items-center gap-x-3 ${className}`}>
      <Text className="text-ui-fg-error">{errorText(error, t)}</Text>
      <Button size="small" variant="secondary" onClick={onRetry}>{t("rr.retry")}</Button>
    </div>
  )
}
