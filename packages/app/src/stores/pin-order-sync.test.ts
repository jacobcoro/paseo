import { expect, test } from "vitest";
import { createPinSync, reconcilePins } from "./pin-order-sync";
test("keeps other hosts and orders pins without changing membership", () => {
  expect(reconcilePins(["x:a", "y:k", "x:b"], "x", ["b", "a", "a"])).toEqual(["x:b", "y:k", "x:a"]);
});
test("desktop seeds once, mobile drag wins over stale reads and survives a dropped write", async () => {
  let desktop = ["x:a", "x:b"],
    phone = ["x:b"];
  let remote: string[] | undefined;
  const rpc = async (input: { save?: string[]; seed?: string[] }) =>
    (remote = input.save ?? remote ?? input.seed);
  const a = createPinSync("x"),
    b = createPinSync("x");
  const refresh = () =>
    a.refresh(
      rpc,
      () => desktop,
      (v) => {
        desktop = v;
      },
      true,
    );
  await refresh();
  await b.refresh(
    rpc,
    () => phone,
    (v) => {
      phone = v;
    },
    false,
  );
  expect(phone).toEqual(desktop);
  const stale = b.refresh(
    rpc,
    () => phone,
    (v) => {
      phone = v;
    },
    false,
  );
  phone = ["x:b", "x:a"];
  b.drag(phone);
  await stale;
  expect(phone[0]).toBe("x:b");
  await expect(
    b.refresh(
      async () => {
        throw Error("offline");
      },
      () => phone,
      () => {},
      false,
    ),
  ).rejects.toThrow("offline");
  await b.refresh(
    rpc,
    () => phone,
    () => {},
    false,
  );
  await refresh();
  expect(desktop).toEqual(phone);
});
