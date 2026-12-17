import { render, screen, waitFor } from "@testing-library/react";
import App from "./App";

const mockSessionUser = {
  _id: "57231f1a30e4351f4e9f4bd7",
  first_name: "Ian",
  last_name: "Malcolm",
  login_name: "malcolm",
};

const mockUsers = [
  {
    _id: "57231f1a30e4351f4e9f4bd7",
    first_name: "Ian",
    last_name: "Malcolm",
  },
];

afterEach(() => {
  jest.resetAllMocks();
});

test("shows Please Login and LoginRegister when unauthenticated", async () => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: false,
      status: 401,
      statusText: "Unauthorized",
      headers: { get: () => "application/json" },
      json: () => Promise.resolve({ message: "Unauthorized" }),
    })
  );

  render(<App />);

  expect(
    await screen.findByRole("button", { name: /Register Me/i })
  ).toBeInTheDocument();
  expect(screen.getByText("Please Login")).toBeInTheDocument();

  expect(screen.getByText(/Đào Công Sơn/i)).toBeInTheDocument();
  expect(global.fetch).not.toHaveBeenCalledWith(
    "http://localhost:8081/api/user/list",
    expect.anything()
  );
});

test("shows Hi <firstname>, Add Photo, Logout, and UserList when authenticated", async () => {
  global.fetch = jest.fn((url) => {
    if (url.endsWith("/admin/session")) {
      return Promise.resolve({
        ok: true,
        headers: { get: () => "application/json" },
        json: () => Promise.resolve(mockSessionUser),
      });
    }
    if (url.endsWith("/api/user/list")) {
      return Promise.resolve({
        ok: true,
        headers: { get: () => "application/json" },
        json: () => Promise.resolve(mockUsers),
      });
    }
    return Promise.resolve({
      ok: true,
      headers: { get: () => "application/json" },
      json: () => Promise.resolve({}),
    });
  });

  render(<App />);

  await waitFor(() => {
    expect(screen.getByText(/Hi Ian/i)).toBeInTheDocument();
  });

  expect(screen.getByRole("button", { name: /Add Photo/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Logout/i })).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.getByText(/Ian Malcolm/i)).toBeInTheDocument();
  });
});
