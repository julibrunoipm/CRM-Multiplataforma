#pragma once

#include "crm/domain/Client.hpp"

#include <cstddef>
#include <optional>
#include <string>
#include <unordered_map>
#include <vector>

namespace crm {

class InMemoryClientRepository {
public:
    void add(const Client& client);
    std::optional<Client> findById(const std::string& id) const;
    std::vector<Client> findAll() const;
    void update(const Client& client);
    bool remove(const std::string& id);
    std::size_t size() const;

private:
    std::unordered_map<std::string, Client> clients_;
};

}  // namespace crm
