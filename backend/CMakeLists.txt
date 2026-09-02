cmake_minimum_required(VERSION 3.16)

project(CrmMultiplataforma VERSION 0.1.0 LANGUAGES CXX)

find_package(Threads REQUIRED)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(crm_domain
    src/domain/Client.cpp
    src/domain/Opportunity.cpp
    src/domain/Role.cpp
    src/domain/SaleStatus.cpp
    src/domain/User.cpp
)

target_include_directories(crm_domain
    PUBLIC include
)

add_library(crm_application
    src/repository/FileClientRepository.cpp
    src/repository/InMemoryClientRepository.cpp
    src/repository/FileOpportunityRepository.cpp
)

target_include_directories(crm_application
    PUBLIC include
)

target_link_libraries(crm_application
    PUBLIC crm_domain
)

add_library(crm_console
    src/console/ConsoleApp.cpp
)

target_include_directories(crm_console
    PUBLIC include
)

target_link_libraries(crm_console
    PUBLIC crm_application
)

add_library(crm_web
    src/web/WebServer.cpp
)

target_include_directories(crm_web
    PUBLIC include
    PRIVATE vendor
)

if(WIN32)
    target_compile_definitions(crm_web PRIVATE _WIN32_WINNT=0x0A00)
endif()

target_link_libraries(crm_web
    PUBLIC crm_application
    PRIVATE Threads::Threads
)

if(WIN32)
    target_link_libraries(crm_web PRIVATE ws2_32)
endif()

add_executable(crm_backend
    src/main.cpp
)

target_link_libraries(crm_backend
    PRIVATE crm_console crm_web
)

include(CTest)

if(BUILD_TESTING)
    add_executable(user_test
        tests/UserTest.cpp
    )

    target_link_libraries(user_test
        PRIVATE crm_domain
    )

    add_test(NAME user_test COMMAND user_test)

    add_executable(client_test
        tests/ClientTest.cpp
    )

    target_link_libraries(client_test
        PRIVATE crm_domain
    )

    add_test(NAME client_test COMMAND client_test)

    add_executable(opportunity_test
        tests/OpportunityTest.cpp
    )

    target_link_libraries(opportunity_test
        PRIVATE crm_domain
    )

    add_test(NAME opportunity_test COMMAND opportunity_test)

    add_executable(client_repository_test
        tests/InMemoryClientRepositoryTest.cpp
    )

    target_link_libraries(client_repository_test
        PRIVATE crm_application
    )

    add_test(NAME client_repository_test COMMAND client_repository_test)

    add_executable(file_client_repository_test
        tests/FileClientRepositoryTest.cpp
    )

    target_link_libraries(file_client_repository_test
        PRIVATE crm_application
    )

    add_test(NAME file_client_repository_test COMMAND file_client_repository_test)

    add_executable(console_app_test
        tests/ConsoleAppTest.cpp
    )

    target_link_libraries(console_app_test
        PRIVATE crm_console
    )

    add_test(NAME console_app_test COMMAND console_app_test)
endif()
