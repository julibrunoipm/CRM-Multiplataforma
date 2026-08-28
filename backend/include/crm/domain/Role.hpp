#pragma once

#include <string>
#include <string_view>

namespace crm {

enum class Role {
    Seller,
    Manager,
    Administrator,
};

std::string roleToString(Role role);
Role roleFromString(std::string_view role);

}  // namespace crm
