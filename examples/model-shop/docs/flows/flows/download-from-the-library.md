---
id: download-from-the-library
title: Download from the library
status: shipped
actors: [painter]
entry: checkout.done
---

**Goal:** get the pre-supported files in the format the slicer wants.

---

```starboard-flow
@checkout.done
  #to-library -> @account.library

@account.library
  #download -> @account.download

@account.download
  #cancel -> @account.library
```

---

1. Tap @checkout.done#to-library, or sign in from the header
   and open the library later.
2. Find the model in @account.library#owned and tap
   @account.library#download.
3. Choose @account.download#variant and @account.download#format, then tap
   @account.download#get.
