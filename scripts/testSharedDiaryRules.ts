import "firebase/compat/firestore";

import { readFileSync } from "node:fs";

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";

const OWNER_UID = "shared-diary-owner";
const OTHER_UID = "shared-diary-reader";
const sharedDiaryPath = "sharedDiaries/share-rules-test";
const diary = {
  id: "rules-test-diary",
  uid: OWNER_UID,
  content: "共有日記の検証",
};

const environment = await initializeTestEnvironment({
  projectId: "demo-memoir-ai-shared-diary-rules",
  firestore: {
    host: "127.0.0.1",
    port: 18080,
    rules: readFileSync("firebase/firestore.rules", "utf8"),
  },
});

try {
  await environment.clearFirestore();

  const owner = environment
    .authenticatedContext(OWNER_UID)
    .firestore()
    .doc(sharedDiaryPath);
  const other = environment
    .authenticatedContext(OTHER_UID)
    .firestore()
    .doc(sharedDiaryPath);
  const guest = environment
    .unauthenticatedContext()
    .firestore()
    .doc(sharedDiaryPath);

  await assertFails(guest.set(diary));
  await assertFails(other.set(diary));
  await assertSucceeds(owner.set(diary));

  const published = await assertSucceeds(guest.get());
  if (published.data()?.content !== diary.content) {
    throw new Error("The published diary was not readable without signing in.");
  }

  const edit = { content: "公開内容を更新" };
  await assertFails(other.update(edit));
  await assertFails(guest.update(edit));
  await assertSucceeds(owner.update(edit));
  await assertFails(other.delete());
  await assertFails(guest.delete());
  await assertSucceeds(owner.delete());

  const unpublished = await assertSucceeds(guest.get());
  if (unpublished.exists) {
    throw new Error("The shared diary still exists after unpublishing.");
  }

  console.log(
    "Shared diary publication, owner permissions and unpublishing passed.",
  );
} finally {
  await environment.cleanup();
}
