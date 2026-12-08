---
title: "Integration testing"
description: "How to test with Magic: How you can create integration tests, interact with the runtime and what might be useful."
---

The idea of integration testing with Magic is essentially the following:

- Magic will automatically start all Docker containers and services needed for your application.
- Magic will start your actual app in a separate goroutine in the same process as the testing runtime.
- All of your tests are executed by the Go testing runtime (like normal, with the same environment variables set as your application).

## Getting started

Before you can use Magic for integration testing, please make sure you have [set up Magic properly](/magic/documentation/integrating-magic).

### Adding the startup hook

After that, there is actually one more thing that's required to get your app and running with Magic. Magic has to wait for your app to start up before any of the integration tests can begin. So what you need to do is call `magic.AppStarted()` once after your app has been started. If you're using the web framework Fiber, your code for this could look like this:

```go
// Add a startup hook to notify Magic of the app start
app.Hooks().OnListen(func(listenData fiber.ListenData) error {
	if fiber.IsChild() {
		return nil
	}

	// Tell Magic the app has started: Makes sure tests start to run after this.
	magic.AppStarted()
	return nil
})
```

### Setting up the testing runtime

From here on, it assumed that you know how to test projects in Go. If not, you may wanna research how to do that first.

There is literally only one step to integrate Magic with your tests: Go to one of your `[something]_test.go` files where you want to integrate Magic and add a `TestMain` function like this:

```go
func TestMain(m *testing.M) {
	magic.PrepareTesting(m, /* the build function for your Magic config */)
}
```

If you want some inspiration and see real tests written with Magic, you can take a look at the ones in our [real project example](https://github.com/Liphium/magic/blob/main/examples/real-project/starter/start_test.go).

What you can now do:

- Create tests like normal, your app is running in the same process in a different goroutine.
- All of the environment variables are shared with your app, meaning `os.Getenv` will return the same in your app as in your tests (you can use this to get the path to your API if you're creating a web service for example).
- You can call scripts you have created to simplify some of your tests (as any other function).
  - If your scripts need the **Magic runner**, read below.

### Why are containers kept alive?

Since Magic **v4.2.0** we started keeping containers alive to improve performance. They are still completely wiped, just with implementations depending on what kind of service it is.

You can turn this keep alive functionality off by deactivating the `m-keep-alive` flag:

```sh
go test [path] -m-keep-alive=false
```

## The runtime

You may want to know more about how Magic runs your tests internally, since we of course also spin up all of your services, like when you do `go run .` normally.

### How it works under the hood

Magic has [profiles](/magic/getting-started/concepts#profiles) that allow you to create multiple instances of your app and we use the `test-default` profile for the testing runtime. So what happens before your tests run is essentially just `go run . --profile test-default` in a different goroutine. Your tests and your app are sharing the same process and same memory (in a way).

**Hint:** You can use `ctx.Profile()` to check which profile is currently being used in your `PlanDeployment` function in the config. This allows you to also set different environment variables specifically for testing by simply checking `ctx.Profile() == "test-default"`.

The only exception is that in this test profile all of the data in your containers is **cleared** before your tests run, we do this to give you a predictable testing environment. **This is not done before every test, just before ALL of your tests within the same module run**.

### What this means

- You're essentially getting a fresh environment for every module where you use `magic.PrepareTesting`.
- Magic's test runner will make sure none of your tests write to the same containers at the same time using lock files.
- You can interact with your app's server or database however you want.
- Your app sees the same environment variables as you do (just like normal `go test`).
- Your app sees the same global state as you do (just like normal `go test`).

## Getting the Magic runner

For your tests, as for anything else in Magic, it's run by `mrunner.Runner`. This object provides you with a lot of useful functions and if you want to use any of its functionality in tests, you can get it like this:

```go
magic.GetTestRunner()
```

### Convenient methods

One of the things you may wanna do with it is, for example, drop all of the tables in your test database. For this reason, the runner provides you with a nice method:

```go
runner.RunInstruction(mconfig.InstructionReset)
```

You can find a list of all instructions in [Magic concepts](/magic/getting-started/concepts#instructions). All of our official drivers also specify which instructions they implement. Be sure to check those pages, too.

If there is still anything you don't understand about Magic's testing runtime, let us know and we'll expand this section and, of course, hopefully explain it to you in a better way. If there is some functionality you are missing, you can always create feature requests in our repository.
