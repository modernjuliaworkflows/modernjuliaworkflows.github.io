+++
title = "Testing your code"
+++

<!-- Setup -->

```!
# hideall
if isdir("MyAwesomePackage")
    rm("MyAwesomePackage"; recursive=true)
end
```

```!pkgtemplates
#hideall
using PkgTemplates
t = Template(dir=pwd(), user="myuser", interactive=false);
t("MyAwesomePackage")
```

```!test-compat
#hideall
# Aqua's `deps_compat` check (below) demands a compat entry for the Test
# stdlib, which PkgTemplates does not generate; a real package author
# should add one just like this.
using TOML
project = TOML.parsefile("MyAwesomePackage/Project.toml")
get!(project, "compat", Dict{String,Any}())["Test"] = "1"
open("MyAwesomePackage/Project.toml", "w") do io
    TOML.print(io, project)
end
```

```!using-awesome
#hideall
using Pkg
Pkg.develop(path="MyAwesomePackage")
```

# Testing your code

In this post, you will learn about tools to check that your code works, keeps working as it grows, and is written well.

<!-- toc -->

## Unit testing

The purpose of the `test` subfolder in a package is [unit testing](https://docs.julialang.org/en/v1/stdlib/Test/): automatically checking that your code behaves the way you want it to.
For instance, if you write your own square root function, you may want to test that it gives the correct results for positive numbers, and errors for negative numbers.

```>sqrt
using Test

@test sqrt(4) ≈ 2

@testset "Invalid inputs" begin
    @test_throws DomainError sqrt(-1)
    @test_throws MethodError sqrt("abc")
end;
```

Such tests belong in `test/runtests.jl`, and they are executed with the `]test` command (in the REPL's Pkg mode).
Unit testing may seem rather naive, or even superfluous, but as your code grows more complex, it becomes easier to break something without noticing.
Testing each part separately will increase the reliability of the software you write.

{% <advanced> %}

To test the arguments provided to the functions within your code (for instance their sign or value), avoid `@assert` (which can be deactivated) and use [ArgCheck.jl](https://github.com/jw3126/ArgCheck.jl) instead.
{% </advanced> %}

## Test dependencies

At some point, your package may require [test-specific dependencies](https://pkgdocs.julialang.org/v1/creating-packages/#Test-specific-dependencies).
This often happens when you need to test compatibility with another package, on which you do not depend for the source code itself.
Or it may simply be due to testing-specific packages like the [code quality](#code-quality) checkers presented below.
For interactive testing work, use [TestEnv.jl](https://github.com/JuliaTesting/TestEnv.jl) to activate the full test environment (faster than running `]test` repeatedly).

## Test frameworks

{% <vscode> %}

The Julia extension also has its own testing framework, which relies on sprinkling "test items" throughout the code.
See [TestItemRunner.jl](https://github.com/julia-vscode/TestItemRunner.jl) for indications on how to use them optimally.
{% </vscode> %}

{% <advanced> %}

If you want to have more control over your tests, you can try

* [ReferenceTests.jl](https://github.com/JuliaTesting/ReferenceTests.jl) to compare function outputs with reference files.
* [ReTest.jl](https://github.com/JuliaTesting/ReTest.jl) to define tests next to the source code and control their execution.
* [TestSetExtensions.jl](https://github.com/ssfrr/TestSetExtensions.jl) to make test set outputs more readable.
* [TestReadme.jl](https://github.com/thchr/TestReadme.jl) to test whatever code samples are in your README.
* [ReTestItems.jl](https://github.com/JuliaTesting/ReTestItems.jl) for an alternative take on VS Code's test item framework.
{% </advanced> %}

## Code coverage

Code coverage refers to the fraction of lines in your source code that are covered by tests.
It is a good indicator of the exhaustiveness of your test suite, albeit not sufficient.
[Codecov](https://about.codecov.io/) is a website that provides easy visualization of this coverage, and many Julia packages use it.
It is available as a [PkgTemplates.jl plugin](/sharing/#github-actions), but you have to perform an [additional configuration step](https://docs.codecov.com/docs/adding-the-codecov-token) on the repo for Codecov to communicate with it.

{% <advanced> %}

For local coverage analysis, [LocalCoverage.jl](https://github.com/JuliaCI/LocalCoverage.jl) provides trivial functions for working with coverage locally without requiring external services.
{% </advanced> %}

## Code quality

Unit tests check what your code does, but some problems only show up when you inspect the package as a whole.
[Aqua.jl](https://github.com/JuliaTesting/Aqua.jl) provides a set of routines that examine other aspects of your package, from unused dependencies to ambiguous methods.
It is usually a good idea to include the following in your tests, with `MyAwesomePackage` replaced by the name of your package:

```>aqua
using Aqua, MyAwesomePackage
Aqua.test_all(MyAwesomePackage)
```

Meanwhile, [JET.jl](https://github.com/aviatesk/JET.jl) is a complementary tool, similar to a static linter.
Here we focus on its [error analysis](https://aviatesk.github.io/JET.jl/stable/jetanalysis/), which can detect errors or typos without even running the code by leveraging type inference.
You can either use it in report mode (with a nice [VS Code display](https://www.julia-vscode.org/docs/stable/userguide/linter/#Runtime-diagnostics)) or in test mode as follows:

```>jet
using JET, MyAwesomePackage
JET.report_package(MyAwesomePackage)
JET.test_package(MyAwesomePackage)
```

Note that both Aqua.jl and JET.jl might pick up false positives: refer to their respective documentations for ways to make them less sensitive.

Finally, [ExplicitImports.jl](https://github.com/ericphanson/ExplicitImports.jl) can help you get rid of generic imports to specify where each of the names in your package comes from.
This is a good practice and makes your code more robust to name conflicts between dependencies.

{% <advanced> %}

For additional code quality tools, consider [ReLint.jl](https://github.com/RelationalAI-oss/ReLint.jl), which provides another linter for Julia code with different rules and checks compared to JET.jl.
{% </advanced> %}

You can also use [pre-commit](https://github.com/pre-commit/pre-commit) to set up hooks that automatically run code quality checks before each commit, ensuring consistent code standards across your project.

<!-- Clean up -->

```!cleanup
#hideall
Pkg.rm("MyAwesomePackage")
```
