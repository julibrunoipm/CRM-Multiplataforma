#include "crm/domain/User.hpp"

#include <utility>

namespace crm {

User::User(std::string id, std::string name, std::string email, const Role role)
    : id_(std::move(id)),
      name_(std::move(name)),
      email_(std::move(email)),
      role_(role)
{
}

const std::string& User::id() const { return id_; }
const std::string& User::name() const { return name_; }
const std::string& User::email() const { return email_; }
Role User::role() const { return role_; }
bool User::isActive() const { return active_; }

void User::setRole(const Role role) { role_ = role; }
void User::setActive(const bool active) { active_ = active; }

bool User::canViewTeamMetrics() const
{
    return role_ == Role::Manager || role_ == Role::Administrator;
}

bool User::canManageUsers() const
{
    return role_ == Role::Administrator;
}

}  // namespace crm
