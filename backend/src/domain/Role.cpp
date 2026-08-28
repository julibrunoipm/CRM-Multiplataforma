#include "crm/domain/Role.hpp"

#include <stdexcept>

namespace crm {

std::string roleToString(const Role role)
{
    switch (role) {
    case Role::Seller:
        return "vendedor";
    case Role::Manager:
        return "gerente";
    case Role::Administrator:
        return "administrador";
    }

    throw std::invalid_argument("Rol desconocido");
}

Role roleFromString(const std::string_view role)
{
    if (role == "vendedor") {
        return Role::Seller;
    }
    if (role == "gerente") {
        return Role::Manager;
    }
    if (role == "administrador") {
        return Role::Administrator;
    }

    throw std::invalid_argument("Rol desconocido: " + std::string(role));
}

}  // namespace crm
