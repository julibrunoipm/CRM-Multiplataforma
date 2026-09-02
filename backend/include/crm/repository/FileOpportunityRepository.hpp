#pragma once

#include "crm/repository/OpportunityRepository.hpp"

#include <filesystem>
#include <map>

namespace crm {

class FileOpportunityRepository : public OpportunityRepository {
public:
    explicit FileOpportunityRepository(std::filesystem::path filePath);

    void add(const Opportunity& opportunity) override;
    std::optional<Opportunity> findById(const std::string& id) const override;
    std::vector<Opportunity> findAll() const override;
    void update(const Opportunity& opportunity) override;
    bool remove(const std::string& id) override;
    size_t size() const override;

private:
    void load();
    void save() const;

    std::filesystem::path filePath_;
    std::map<std::string, Opportunity> opportunities_;
};

}  // namespace crm
