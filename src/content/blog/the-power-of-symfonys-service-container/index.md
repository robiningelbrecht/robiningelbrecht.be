---
title: "The power of Symfony’s service container"
date: 2025-12-08T07:29:26Z
description: "Building a more reliable Mutex service with attributes and autoconfiguration"
image: "./image-1.png"
---

### Building a more reliable Mutex service with attributes and autoconfiguration

A few weeks back I Implemented a custom *Mutex* service for my [Symfony](https://symfony.com/) app, but I wasn’t too happy with the initial implementation, easy to misuse and too error-prone. So I revisited the design, and that’s when I was reminded of just how powerful Symfony’s service container really is.

> A **mutex** (short for mutual exclusion) is a programming mechanism that ensures only one thread can access a shared resource at a time. It prevents race conditions by forcing other threads to wait until the resource is unlocked.

![](./image-1.png)

*Intro image*

## The initial implementation

The initial implementation required passing a lockName argument when locking and releasing. That allowed me to manage multiple independent locks for different processes.

```php
final readonly class Mutex
{
    public function __construct(
        private Connection $connection,
        private Clock $clock,
    ) {
    }

    public function acquireLock(string $lockName): void
    {
        // Functionality to acquire lock.
    }

    public function releaseLock(string $lockName): void
    {
        // Functionality to release lock.
    }
}
```

To use this service, I simply injected it into the classes that needed it and called the relevant methods:

```php
final class ACoolConsoleCommand extends Command
{
    public function __construct(
        private readonly Mutex $mutex,
    )
    {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $this->mutex->acquireLock('myCoolProcess');

        // Some fancy code.

        $this->mutex->releaseLock('myCoolProcess');

        return Command::SUCCESS;
    }
}
```

The example above locks myCoolProcess and ensures that this console command along with any other part of the application trying to run the same process, can’t execute it more than once at the same time.

This worked, but I wasn’t really happy with it. What if I made a typo when passing the lockName, causing the lock to never be released? What if I needed to acquire the same lock somewhere else in the application, and later decided to rename it? Would I have to hunt through the code replacing every occurrence of myCoolProcess with anotherCoolProcess?

This approach felt too error-prone, so it got me thinking: how can I eliminate typos altogether and ensure I always lock and release the correct process?

## The improved version

I eventually came up with this. Notice the WithMutex attribute and also the fact that the lockName parameter is now gone from both the acquireLock and releaseLock methods.

```php
#[WithMutex(lockName: LockName::MY_COOL_PROCESS)]
final class ACoolConsoleCommand extends Command
{
    public function __construct(
        private readonly Mutex $mutex,
    )
    {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $this->mutex->acquireLock();

        // Some fancy code.

        $this->mutex->releaseLock();

        return Command::SUCCESS;
    }
}
```

This approach requires me to add a WithMutex attribute referencing a lock name and solves two problems:

- No more typos, since the lock names are defined using PHP core enums.
- It guarantees that the correct locks are always acquired and released.

### The actual implementation

The only thing left was to tell Symfony that whenever this new attribute is added to a class, it should inject the Mutex service with the lockName defined in the attribute.

First I added a custom [PHP attribute](https://php.watch/versions/8.0/attributes):

```php
#[\Attribute(\Attribute::TARGET_CLASS)]
final readonly class WithMutex
{
    public function __construct(
        private LockName $lockName,
    ) {
    }

    public function getLockName(): LockName
    {
        return $this->lockName;
    }
}
```

Then, I updated the Mutex service by adding an extra constructor parameter and removing the lockName argument from the acquireLock() and releaseLock() methods:

```php
final readonly class Mutex
{
    public function __construct(
        private Connection $connection,
        private Clock $clock,
        private LockName $lockName
    ) {
    }

    public function acquireLock(): void
    {
        // Functionality to acquire lock.
    }

    public function releaseLock(): void
    {
        // Functionality to release lock.
    }
}
```

Next I updated the Kernel.php class and added two things:

- A registerAttributeForAutoconfiguration call, instructing Symfony to tag all classes marked with the WithMutex attribute so we can later inject the correct Mutex service.
- A custom [compiler pass](https://symfony.com/doc/current/service_container/compiler_passes.html) that performs the actual heavy lifting during container initialization.

```php
class Kernel extends BaseKernel
{
    use MicroKernelTrait;

    #[\Override]
    public function build(ContainerBuilder $container): void
    {
        parent::build($container);

        $container->registerAttributeForAutoconfiguration(WithMutex::class, static function (ChildDefinition $definition, WithMutex $attribute): void {
            $definition->addTag('app.mutex', [
                'mutex' => sprintf('mutex.%s', $attribute->getLockName()->value),
            ]);
        });

        $container->addCompilerPass(new AutowireWithMutexPass());
    }
}
```

Last but not least, I added the compiler pass that collects all classes tagged with app.mutex and initializes the appropriate Mutex instance to be injected into each service.

```php
class AutowireWithMutexPass implements CompilerPassInterface
{
    public function process(ContainerBuilder $container): void
    {
        $createdMutexes = [];
        foreach ($container->findTaggedServiceIds('app.mutex') as $id => $tags) {
            $tag = array_first($tags);

            if (!$mutexDefinitionId = $tag['mutex'] ?? null) {
                continue;
            }

            if (!\in_array($mutexDefinitionId, $createdMutexes, true)) {
                $definitionArguments = [];
                if (!$constructorParams = new \ReflectionClass(Mutex::class)->getConstructor()?->getParameters() ?? []) {
                    continue;
                }

                [$prefix, $lockName] = explode('.', (string) $mutexDefinitionId);

                foreach ($constructorParams as $param) {
                    $type = $param->getType();
                    $definitionArguments[] = match ($param->getName()) {
                        'lockName' => LockName::from($lockName),
                        default => new Reference($type->getName()),
                    };
                }

                $container->setDefinition(
                    id: $mutexDefinitionId,
                    definition: new Definition(
                        class: Mutex::class,
                        arguments: $definitionArguments
                    )
                );
                $createdMutexes[] = $mutexDefinitionId;
            }

            $definition = $container->getDefinition($id);
            $binding = new BoundArgument(new Reference($mutexDefinitionId));

            $bindings = $definition->getBindings();
            $bindings[Mutex::class] = $binding;
            $definition->setBindings($bindings);
        }
    }
}
```

## Conclusion

I’m really happy with how this approach turned out. I was able to create a system that’s safer, cleaner, and far less error-prone than my initial implementation. It removes the risk of typos and centralizes lock definitions without any repetitive boilerplate.

It’s a small example of how powerful Symfony’s service container can be when you let it do the heavy lifting. And while this solution may be simple, it fits my needs perfectly and keeps my codebase both robust and maintainable.

**Disclaimer:** I’m aware of Symfony’s [Lock component](https://symfony.com/doc/current/components/lock.html), but it didn’t fully meet my needs, so I decided to build a lightweight solution to fit exactly what I needed.
