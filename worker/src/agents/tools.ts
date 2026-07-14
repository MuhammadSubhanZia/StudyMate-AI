import { Parser } from "expr-eval";

export async function calculatorTool(
  expression: string
): Promise<number | string> {
  try {
    const parser = new Parser();
    const result = parser.evaluate(expression);
    return result;
  } catch {
    return "Invalid expression";
  }
}