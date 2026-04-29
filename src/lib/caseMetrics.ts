/** Метрика кейса: число/текст отдельно от единицы (%, мин., п.п.) — без HTML в полях редактора. */
export type CaseMetricVM = {
  value: string;
  unit: string;
  /** Меньший шрифт единицы (как в старых span.metric-unit--small). */
  unitSmall?: boolean;
  description: string;
};

function splitLegacyMetricHtml(s: string): Pick<CaseMetricVM, "value" | "unit" | "unitSmall"> {
  const trimmed = s.trim();
  const unitSmall = /metric-unit--small/.test(s);
  if (!trimmed.includes("<")) {
    return { value: trimmed, unit: "", unitSmall: false };
  }
  const headMatch = trimmed.match(/^([^<]+)/);
  const valuePart = headMatch ? headMatch[1].trim() : "";
  const units: string[] = [];
  const re = /<span[^>]*>([\s\S]*?)<\/span>/gi;
  let m;
  while ((m = re.exec(trimmed)) !== null) {
    let inner = m[1].replace(/<[^>]+>/g, "").trim();
    inner = inner.replace(/\s+/g, " ").trim();
    if (inner) units.push(inner);
  }
  return {
    value: valuePart,
    unit: units.join(" "),
    unitSmall,
  };
}

/** Приводит объект метрики из БД/JSON/legacy к виду без HTML в value. */
export function normalizeCaseMetricFromUnknown(raw: unknown): CaseMetricVM {
  if (!raw || typeof raw !== "object") {
    return { value: "", unit: "", description: "" };
  }
  const r = raw as Record<string, unknown>;
  const description = String(r.description ?? "");
  const unitFromField = typeof r.unit === "string" ? r.unit.trim() : "";
  const valueField = String(r.value ?? "");
  const unitSmallExplicit = r.unitSmall === true || r.unitSmall === "true";

  if (unitFromField !== "" || !/<[^>]+>/.test(valueField)) {
    return {
      value: valueField.trim(),
      unit: unitFromField,
      unitSmall: unitSmallExplicit ? true : undefined,
      description,
    };
  }

  const split = splitLegacyMetricHtml(valueField);
  return {
    value: split.value,
    unit: split.unit,
    unitSmall: split.unitSmall ? true : undefined,
    description,
  };
}

export function normalizeCaseMetricsFromUnknownArr(arr: unknown): CaseMetricVM[] {
  if (!Array.isArray(arr) || arr.length === 0) {
    return [{ value: "", unit: "", description: "" }];
  }
  return arr.map(normalizeCaseMetricFromUnknown);
}
