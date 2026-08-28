cmake_minimum_required(VERSION 3.16)

project(CrmMultiplataforma VERSION 0.1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(crm_domain
    src/domain/Client.cpp
    src/domain/Role.cpp
    src/domain/User.cpp
)

target_include_directories(crm_domain
    PUBLIC include
)

add_executable(crm_backend
    src/main.cpp
)

target_link_libraries(crm_backend
    PRIVATE crm_domain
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
endif()
