---
title: "Changelog"
description: "When we ship breaking changes or change important things, you'll find them in here."
---

In case important things about Magic are changed, we'll mention them in a big changelog here with links into the documentation as well, so you can more easily adopt new stuff and now where new guidelines are.

## v4.2.0

We've made test runs significantly faster in this release by re-using containers for testing. This means, just like normal startup, containers will stay started in the background until you shut them down manually using Docker. Keep reading to learn what this affects.

For drivers, this requires the new `service:reset` instruction to be implemented by service drivers for them to work properly with this release. Otherwise containers might stay stale from previous test runs. All of our official drivers already do this properly. On the other hand, we generally also recommend you clean the services you need in front of each test anyway since adding other tests might cause it to break otherwise.

You can make containers shut down like normal by deactivating the `m-keep-alive` flag:

```sh
go test [path] -m-keep-alive=false
```

## Other changelogs

If you are interested in changelogs before this version, please refer to our `CHANGELOG.md` files. They are maintained automatically in every folder of the [Magic repository](https://github.com/Liphium/magic) automatically. Sometimes there are weird messages in there, just ignore those. Mistakes sometimes happen.
