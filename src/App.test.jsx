// End-to-end flow test: runs the whole app against the MOCK api, no backend.
import { describe, it, expect, beforeEach, beforeAll } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import useAppStore from "./store/useAppStore";
import { setMockLatency } from "./api";

beforeAll(() => setMockLatency(0));

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({
    user: null, authToken: null, tickets: [],
    stations: [], marketStats: null, selectedStation: null,
  });
});

function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

async function login(user) {
  await user.type(screen.getByLabelText(/email address/i), "driver@fuelup.ng");
  await user.type(screen.getByLabelText(/secure password/i), "secret123");
  await user.click(screen.getByRole("button", { name: /login to map/i }));
}

describe("auth", () => {
  it("sends logged-out users to the login screen", () => {
    renderApp("/wallet");
    expect(screen.getByRole("button", { name: /login to map/i })).toBeInTheDocument();
  });

  it("shows an error for a bad password and stays on login", async () => {
    const user = userEvent.setup();
    renderApp("/auth");
    await user.type(screen.getByLabelText(/email address/i), "driver@fuelup.ng");
    await user.type(screen.getByLabelText(/secure password/i), "123");
    await user.click(screen.getByRole("button", { name: /login to map/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/incorrect email or password/i);
  });
});

describe("map", () => {
  it("filters stations by search text and shows an empty state", async () => {
    const user = userEvent.setup();
    renderApp("/auth");
    await login(user);

    // default filter is "PMS Available": station-004 (MRS Ikeja) is out of PMS
    await screen.findByRole("button", { name: /NNPC Station, Yaba/i });
    expect(screen.queryByRole("button", { name: /MRS Filling Station/i })).not.toBeInTheDocument();

    await user.type(screen.getByRole("searchbox"), "lekki");
    expect(screen.getByRole("button", { name: /TotalEnergies, Lekki/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /NNPC Station, Yaba/i })).not.toBeInTheDocument();

    await user.clear(screen.getByRole("searchbox"));
    await user.type(screen.getByRole("searchbox"), "zzzz");
    expect(screen.getByText(/no stations match/i)).toBeInTheDocument();
  });
});

describe("full reservation flow (no backend)", () => {
  it("login → pick station → pay → ticket → shows up in history", async () => {
    const user = userEvent.setup();
    renderApp("/auth");
    await login(user);

    await user.click(await screen.findByRole("button", { name: /NNPC Station, Yaba/i }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: /reserve & pay now/i }));

    // Checkout: 20L × ₦850 + 2% fee = ₦17,340
    expect(await screen.findByRole("heading", { name: /reserve fuel/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /increase litres/i }));
    await user.click(screen.getByRole("button", { name: /decrease litres/i }));
    expect(screen.getByRole("button", { name: /pay ₦17,340 securely/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /pay ₦17,340 securely/i }));

    // Ticket
    expect(await screen.findByText(/reservation confirmed/i)).toBeInTheDocument();
    expect(screen.getByRole("timer")).toHaveTextContent(/^00:5\d:\d\d$|^01:00:00$/);
    expect(useAppStore.getState().tickets).toHaveLength(1);
    expect(useAppStore.getState().user.fuel_points).toBe(1250 + 173);

    // History shows it, and tapping reopens the same ticket
    await user.click(screen.getByRole("button", { name: /history/i }));
    const row = await screen.findByRole("button", { name: /NNPC Station, Yaba/i });
    await user.click(row);
    await waitFor(() =>
      expect(screen.getByText(/reservation confirmed/i)).toBeInTheDocument()
    );
  });

  it("redirects /checkout without a station back to the map", async () => {
    useAppStore.setState({ user: { id: "u", name: "T", email: "t@t.com", fuel_points: 0 } });
    renderApp("/checkout");
    expect(await screen.findByRole("searchbox")).toBeInTheDocument();
  });

  it("redirects an unknown ticket id to history", async () => {
    useAppStore.setState({ user: { id: "u", name: "T", email: "t@t.com", fuel_points: 0 } });
    renderApp("/ticket/does-not-exist");
    expect(await screen.findByRole("heading", { name: /my tickets/i })).toBeInTheDocument();
  });
});
