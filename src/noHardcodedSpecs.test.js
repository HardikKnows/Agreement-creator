import { render, screen, fireEvent, within } from "@testing-library/react";
import App from "./App";
import { scopeTableRows } from "./Services/defaults";

// The card wrapper is a <section>; scoping queries to it keeps the assertions
// unambiguous now that Scope and Specification share some example wording.
const card = (title) => screen.getByRole("heading", { name: title }).closest("section");

test("specification fields start empty and nothing is pre-filled", () => {
  render(<App />);
  const specs = within(card("Specification of Work"));

  const wall = specs.getByPlaceholderText(/e\.g\. 9 inch/i);
  expect(wall).toHaveValue("");
  fireEvent.change(wall, { target: { value: "9 inch" } });
  expect(wall).toHaveValue("9 inch");

  // suggested scope wording is opt-in, not pre-applied
  expect(screen.queryByDisplayValue(/Earth work in excavations/i)).toBeNull();

  // payment table has no seeded figures
  expect(screen.queryByDisplayValue("425000")).toBeNull();
  expect(screen.queryByDisplayValue("2100")).toBeNull();
});

test("a scope item is captured as scope name then description", () => {
  render(<App />);
  const scope = within(card("Scope of Work"));

  fireEvent.change(scope.getByPlaceholderText(/e\.g\. Wall Thickness/i), {
    target: { value: "Wall Thickness" },
  });
  fireEvent.change(scope.getByPlaceholderText(/e\.g\. 9 inch/i), {
    target: { value: "9 inch" },
  });
  fireEvent.click(scope.getByText(/Add to Scope Table/i));

  expect(scope.getByDisplayValue("Wall Thickness")).toBeInTheDocument();
  expect(scope.getByDisplayValue("9 inch")).toBeInTheDocument();
});

test("the scope table only contains rows the builder supplied", () => {
  expect(scopeTableRows({})).toEqual([]);
  expect(
    scopeTableRows({
      cement: "UltraTech",
      steel: "Kamdhenu",
      steelGrade: "FE 500",
      scopeItems: [
        { id: 1, scope: "Wall Thickness", description: "9 inch" },
        { id: 2, scope: "", description: "" },
      ],
    })
  ).toEqual([
    { scope: "Cement", description: "UltraTech" },
    { scope: "Steel", description: "Kamdhenu FE 500" },
    { scope: "Wall Thickness", description: "9 inch" },
  ]);
});
