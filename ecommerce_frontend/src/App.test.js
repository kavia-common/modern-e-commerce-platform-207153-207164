import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders RetroShop brand", () => {
  render(<App />);
  const brand = screen.getByText(/RetroShop/i);
  expect(brand).toBeInTheDocument();
});
