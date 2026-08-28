#pragma once

#include "crm/domain/Role.hpp"

#include <string>

namespace crm {

class User {
public:
    User(std::string id, std::string name, std::string email, Role role);

    const std::string& id() const;
    const std::string& name() const;
    const std::string& email() const;
    Role role() const;
    bool isActive() const;

    void setRole(Role role);
    void setActive(bool active);

    bool canViewTeamMetrics() const;
    bool canManageUsers() const;

private:
    std::string id_;
    std::string name_;
    std::string email_;
    Role role_;
    bool active_ = true;
};

}  // namespace crm
