#pragma once

#include "crm/domain/Client.hpp"

#include <cstddef>
#include <optional>
#include <string>
#include <vector>

namespace crm {

class ClientRepository {
public:
    virtual ~ClientRepository() = default;

    virtual void add(const Client& client) = 0;
    virtual std::optional<Client> findById(const std::string& id) const = 0;
    virtual std::vector<Client> findAll() const = 0;
    virtual void update(const Client& client) = 0;
    virtual bool remove(const std::string& id) = 0;
    virtual std::size_t size() const = 0;
};

}  // namespace crm
